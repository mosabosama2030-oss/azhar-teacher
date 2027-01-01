/* =====================================================================
   محرك البحث الذكي — معلمة الأزهر، الصف الثالث الإعدادي الأزهري
   ملف مستقل: صفر مكتبات، صفر شبكة، ولا بيلمس أي ملف محرك موجود.
   كل الكلاسات والأسماء العامة ببادئة azss-/AZHAR_SMART_SEARCH.

   اللي بيعمله:
   ١. تطبيع عربي كامل: أإآٱ→ا، ة→ه، ى→ي، ؤ→و، ئ→ي، حذف التشكيل والتطويل،
      أرقام هندية (٠-٩) وفارسية (۰-۹) وأرقام سفلية (₂) → أرقام عربية، مسافات.
   ٢. بحث ضبابي بيتحمّل غلطة أو اتنين، وبيقوا للمستخدم إنه قرّب.
   ٣. بحث بالرمز أو الاسم أو الصيغة: Al / ألومنيوم / Al₂O₃، والرموز معزولة LTR.
   ٤. بحث شامل في الدروس والأسئلة والقاموس والمعادلات، وكل نتيجة بتقول مكانها.
   ٥. نتائج فورية أثناء الكتابة + تظليل الكلمة المطابقة.
   ٦. ترتيب: مطابقة تامة للاسم ← احتواء ← مشابه.
   ٧. فهم سؤال: شيل كلمات الزيادة، استخرج الكيان، صنّف نوع السؤال،
      ورجّع جواب مباشر من نص الكتاب نفسه بصفحته — مش قايمة نتائج.
   ٨. ممنوع تأليف: لو الجواب مش في الكتاب، بيقول «ده مش في الكتاب» + أقرب حاجة.
   ٩. القاموس (جدول دوري/أعداد ذرية) مصدر منفصل معلّم إنه برّه نص الكتاب.
   ١٠. prefers-reduced-motion بيشيل أي حركة.

   التركيب عند الدمج (سطرين، بره أي ملف محرك):
      <script src="smart-search.js"></script>            بعد search.js في index.html
      "smart-search.js",                                  في مصفوفة scripts في bundle.mjs
   بعد التحميل بيسجّل window.AZHAR_SMART_SEARCH و window.AZHAR_SMART_SEARCH_UI،
   وبيخلي مسار «search» في app.js يستخدمه (استبدال window.AZHAR_SEARCH_UI في الذاكرة).

   الفحص: node tools/check-smart-search.mjs
   ===================================================================== */
(function (root) {
  'use strict';

  var VERSION = '1.0.0';
  var W = root || (typeof window !== 'undefined' ? window : {});
  var HAS_DOM = (typeof document !== 'undefined' && document && document.getElementById);

  /* ==================================================================
     ١) التطبيع العربي
     ================================================================== */
  var TASHKEEL = [
    [0x0610, 0x061A], [0x064B, 0x065F], [0x0670, 0x0670], [0x06D6, 0x06ED]
  ];
  function isTashkeel(code) {
    for (var i = 0; i < TASHKEEL.length; i++) {
      if (code >= TASHKEEL[i][0] && code <= TASHKEEL[i][1]) return true;
    }
    return false;
  }
  /* الأرقام: هندية ٠-٩، فارسية ۰-۹، سفلية ₂-₉، علوية ¹²³، ونقاط عشرية عربية */
  function digitOf(code) {
    if (code >= 0x0660 && code <= 0x0669) return String(code - 0x0660);
    if (code >= 0x06F0 && code <= 0x06F9) return String(code - 0x06F0);
    if (code >= 0x2080 && code <= 0x2089) return String(code - 0x2080);
    if (code >= 0x2070 && code <= 0x2079) return String(code - 0x2070);
    if (code === 0x00B2) return '2';
    if (code === 0x00B3) return '3';
    if (code === 0x00B9) return '1';
    if (code === 0x00B0) return '';   /* علامة الدرجة */
    return null;
  }
  var SEP_RE = /[\u060C\u061B\u061F\u066B\u066C\u00AB\u00BB"'\u201C\u201D\u2018\u2019()\[\]{}<>:;,.!?\/\\|+=*_~`^%$#@&\-\u2010\u2011\u2012\u2013\u2014\u2212\u2192\u2190\u21CC\u21CB]/g;
  function nz(s) {
    s = (s == null ? '' : String(s));
    var out = '', i, code, d;
    for (i = 0; i < s.length; i++) {
      code = s.charCodeAt(i);
      d = digitOf(code);
      if (d !== null) { out += d; continue; }
      if (code === 0x0640) continue;            /* تطويل */
      if (isTashkeel(code)) continue;           /* تشكيل */
      out += s.charAt(i);
    }
    out = out
      .replace(/[\u0623\u0625\u0622\u0671\u0672\u0673]/g, '\u0627')  /* أ إ آ ٱ → ا */
      .replace(/\u0649/g, '\u064A')                                   /* ى → ي */
      .replace(/\u0629/g, '\u0647')                                   /* ة → ه */
      .replace(/\u0624/g, '\u0648')                                   /* ؤ → و */
      .replace(/\u0626/g, '\u064A');                                  /* ئ → ي */
    return out.replace(SEP_RE, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
  }
  /* العامية بتزوّد «ب» على الفعل: بتتكون / بيتفاعل / بنقول. بنجرّب الشكلين. */
  function colloqVariants(t) {
    var out = [];
    if (t.length >= 5 && /^\u0628[\u062a\u064a\u0646]/.test(t)) out.push(t.slice(1));
    if (t.length >= 5 && /^\u0647[\u062a\u064a\u0646]/.test(t)) out.push(t.slice(1));
    if (t.length >= 5 && /^[\u062a\u064a\u0646]/.test(t)) out.push('\u0628' + t);
    return out;
  }
  function deAl(w) {
    return (w.length > 3 && w.indexOf('\u0627\u0644') === 0) ? w.slice(2) : w;
  }
  /* كلمات وظيفية: بتتشال من السؤال، وبتتساب في البحث لوحدها */
  var STOP = {};
  ('من في على عن الي الى مع هذا هذه ذلك تلك التي الذي اللي هو هي هم ان انه انها لا ما لم لن قد كان كانت يكون تكون كل بعض او ثم بل حتى اي اى بين عند بعد قبل كما لكن حيث اذا وهو وهي وفي ومن وعلى فان به بها له لها فيه فيها منه منها عليه عليها اليه اليها ده دي دول بقى كمان طيب بس غير نحو مثل ايضا كذلك وقد وكان هذا هؤلاء هن انتم انت انا نحن').split(' ')
    .forEach(function (w) { STOP[nz(w)] = 1; });

  function tokensOf(nstr) {
    var parts = String(nstr || '').split(' ');
    var out = [];
    for (var i = 0; i < parts.length; i++) if (parts[i]) out.push(parts[i]);
    return out;
  }
  function contentTokens(nstr) {
    var all = tokensOf(nstr), keep = [];
    for (var i = 0; i < all.length; i++) if (!STOP[all[i]]) keep.push(all[i]);
    return keep.length ? keep : all;
  }

  /* ==================================================================
     ٢) قاموس الكيمياء — مصدر منفصل، برّه نص الكتاب
     الرموز وأسماء العناصر زي كتاب الطالب ص٦ (متسلسلة النشاط الكيميائي).
     الأعداد الذرية والتوزيع الإلكتروني من PubChem Periodic Table (مرجع خارجي).
     المركبات والمعادلات: نصوص الكتاب نفسه بصفحاتها.
     ================================================================== */
  var ELEMENTS = [
    { sym: 'H',  ar: 'هيدروجين', Z: 1,  shells: [1],              val: [1],    page: 'ص٥' },
    { sym: 'Li', ar: 'ليثيوم',   Z: 3,  shells: [2, 1],           val: [1],    page: 'ص٦' },
    { sym: 'C',  ar: 'كربون',    Z: 6,  shells: [2, 4],           val: [4],    page: 'ص١٨' },
    { sym: 'O',  ar: 'أكسجين',   Z: 8,  shells: [2, 6],           val: [2],    page: 'ص٣' },
    { sym: 'Na', ar: 'صوديوم',   Z: 11, shells: [2, 8, 1],        val: [1],    page: 'ص٦' },
    { sym: 'Mg', ar: 'ماغنسيوم', Z: 12, shells: [2, 8, 2],        val: [2],    page: 'ص٤' },
    { sym: 'Al', ar: 'ألومنيوم', Z: 13, shells: [2, 8, 3],        val: [3],    page: 'ص٦' },
    { sym: 'S',  ar: 'كبريت',    Z: 16, shells: [2, 8, 6],        val: [2],    page: 'ص٢١' },
    { sym: 'Cl', ar: 'كلور',     Z: 17, shells: [2, 8, 7],        val: [1],    page: 'ص٥' },
    { sym: 'K',  ar: 'بوتاسيوم', Z: 19, shells: [2, 8, 8, 1],     val: [1],    page: 'ص٦' },
    { sym: 'Ca', ar: 'كالسيوم',  Z: 20, shells: [2, 8, 8, 2],     val: [2],    page: 'ص٥' },
    { sym: 'Fe', ar: 'حديد',     Z: 26, shells: [2, 8, 14, 2],    val: [2, 3], page: 'ص٤' },
    { sym: 'Cu', ar: 'نحاس',     Z: 29, shells: [2, 8, 18, 1],    val: [2],    page: 'ص٤' },
    { sym: 'Zn', ar: 'خارصين',   Z: 30, shells: [2, 8, 18, 2],    val: [2],    page: 'ص٨' },
    { sym: 'Ag', ar: 'فضة',      Z: 47, shells: [2, 8, 18, 18, 1], val: [1],   page: 'ص١١' },
    { sym: 'Sn', ar: 'قصدير',    Z: 50, shells: [2, 8, 18, 18, 4], val: [2, 4], page: 'ص٦' },
    { sym: 'Ba', ar: 'باريوم',   Z: 56, shells: [2, 8, 18, 18, 8, 2], val: [2], page: 'ص٦' },
    { sym: 'Pt', ar: 'بلاتين',   Z: 78, shells: [2, 8, 18, 32, 17, 1], val: [2, 4], page: 'ص٦' },
    { sym: 'Au', ar: 'ذهب',      Z: 79, shells: [2, 8, 18, 32, 18, 1], val: [3, 1], page: 'ص٦' },
    { sym: 'Hg', ar: 'زئبق',     Z: 80, shells: [2, 8, 18, 32, 18, 2], val: [2], page: 'ص٤' },
    { sym: 'Pb', ar: 'رصاص',     Z: 82, shells: [2, 8, 18, 32, 18, 4], val: [2, 4], page: 'ص٢٧' }
  ];
  var GROUPS = [
    { sym: 'OH',  ar: 'هيدروكسيد', val: 1, page: 'ص١٠' },
    { sym: 'NO3', ar: 'نترات',     val: 1, page: 'ص١١' },
    { sym: 'SO4', ar: 'كبريتات',   val: 2, page: 'ص٨' },
    { sym: 'CO3', ar: 'كربونات',   val: 2, page: 'ص٥' }
  ];
  var COMPOUNDS = [
    { ar: 'أكسيد الماغنسيوم', f: 'MgO', page: 'ص٤' },
    { ar: 'أكسيد النحاس', f: 'CuO', page: 'ص٤' },
    { ar: 'أكسيد الزئبق', f: 'HgO', page: 'ص٤' },
    { ar: 'أكسيد الكالسيوم', f: 'CaO', page: 'ص٥' },
    { ar: 'أكسيد الحديد المغناطيسي', f: 'Fe3O4', page: 'ص٤' },
    { ar: 'ثاني أكسيد الكربون', f: 'CO2', page: 'ص٥' },
    { ar: 'كلوريد الماغنسيوم', f: 'MgCl2', page: 'ص٥' },
    { ar: 'حمض الهيدروكلوريك', f: 'HCl', page: 'ص٥' },
    { ar: 'الماء', f: 'H2O', page: 'ص١٠' },
    { ar: 'كلوريد الصوديوم', f: 'NaCl', page: 'ص١٠' },
    { ar: 'هيدروكسيد الصوديوم', f: 'NaOH', page: 'ص١٠' },
    { ar: 'كربونات الكالسيوم', f: 'CaCO3', page: 'ص٥' },
    { ar: 'كربونات الصوديوم', f: 'Na2CO3', page: 'ص١٠' },
    { ar: 'كبريتات النحاس', f: 'CuSO4', page: 'ص٨' },
    { ar: 'كبريتات الخارصين', f: 'ZnSO4', page: 'ص٨' },
    { ar: 'نترات الفضة', f: 'AgNO3', page: 'ص١١' },
    { ar: 'نترات الصوديوم', f: 'NaNO3', page: 'ص١١' },
    { ar: 'كلوريد الفضة', f: 'AgCl', page: 'ص١١' },
    { ar: 'الميثان', f: 'CH4', page: 'ص١٩' },
    { ar: 'أكسيد الألومنيوم', f: 'Al2O3', page: '', book: false }
  ];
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

  /* فهرسة القاموس: رمز/اسم/صيغة → مدخل */
  var DICT = { bySym: {}, byName: {}, byFormula: {}, items: [] };
  (function buildDict() {
    function put(item) { DICT.items.push(item); }
    ELEMENTS.forEach(function (e) {
      var it = { t: 'element', sym: e.sym, ar: e.ar, Z: e.Z, shells: e.shells, val: e.val,
                 page: e.page, book: true, formula: '', kindAr: 'عنصر' };
      put(it);
      DICT.bySym[nz(e.sym)] = it;
      DICT.byName[nz(e.ar)] = it;
    });
    GROUPS.forEach(function (g) {
      var it = { t: 'group', sym: g.sym, ar: g.ar, val: g.val, page: g.page, book: true,
                 kindAr: 'مجموعة ذرية', formula: g.sym };
      put(it);
      DICT.bySym[nz(g.sym)] = DICT.bySym[nz(g.sym)] || it;
      DICT.byName[nz(g.ar)] = it;
    });
    COMPOUNDS.forEach(function (c) {
      var it = { t: 'compound', sym: '', ar: c.ar, formula: c.f, page: c.page,
                 book: c.book !== false, kindAr: 'مركب' };
      put(it);
      DICT.byName[nz(c.ar)] = it;
      DICT.byFormula[nz(c.f)] = it;
    });
    EQUATIONS.forEach(function (q) {
      var it = { t: 'equation', ar: q.what, formula: q.eq, page: q.page, kindAr: q.kind,
                 book: true, eq: q.eq, eqKind: q.kind };
      put(it);
      DICT.byFormula[nz(q.eq)] = DICT.byFormula[nz(q.eq)] || it;
    });
  })();
  /* عناصر الصيغة: Al2O3 → ['Al','O'] */
  function symbolsIn(formula) {
    var s = String(formula || ''), out = [], i = 0, m;
    var re = /([A-Z][a-z]?)(\d*)/g;
    while ((m = re.exec(s))) { if (m[1]) out.push({ sym: m[1], n: m[2] ? +m[2] : 1 }); }
    return out;
  }

  /* ==================================================================
     ٣) بناء الفهرس من بيانات التطبيق (دروس، بنوك، قاموس، معادلات)
     ================================================================== */
  var IDX = null;
  var SUBJ_NAMES = {
    fiqh: 'الفقه', arabic1: 'اللغة العربية — النحو والصرف', arabic2: 'اللغة العربية — المطالعة والنصوص',
    osoul1: 'أصول الدين — الحديث والسيرة', osoul2: 'أصول الدين — التفسير والتوحيد',
    science: 'العلوم العامة والصحة', social: 'الدراسات الاجتماعية', math: 'الرياضيات',
    english: 'اللغة الإنجليزية', culture: 'الثقافة الإسلامية', quran: 'القرآن الكريم',
    tajweed: 'التجويد', computer: 'الكمبيوتر وتكنولوجيا المعلومات', art: 'التربية الفنية',
    advanced: 'المستوى الرفيع'
  };
  function subjectName(id) {
    var S = W.SUBJECTS;
    if (S) {
      if (Object.prototype.toString.call(S) === '[object Array]') {
        for (var i = 0; i < S.length; i++) if (S[i] && S[i].id === id && S[i].name) return S[i].name;
      } else if (S[id] && S[id].name) return S[id].name;
    }
    return SUBJ_NAMES[id] || id;
  }

  function pageOf(s) {
    var m = String(s || '').match(/\(\s*ص\s*[٠-٩0-9]+\s*(?:[–\-]\s*[٠-٩0-9]+\s*)?\)/);
    return m ? m[0].replace(/[()]/g, '').trim() : '';
  }
  function splitSentences(text) {
    var raw = String(text || '').split(/(?<=[.؟!؛])\s+|\n+/);
    var out = [];
    for (var i = 0; i < raw.length; i++) {
      var s = raw[i].trim();
      if (s.length > 3) out.push(s);
    }
    return out;
  }

  function build() {
    if (IDX) return IDX;
    var docs = [];
    var post = Object.create(null);      /* توكن → [أرقام المستندات] */
    var tpost = Object.create(null);     /* توكن في العنوان/الاسم */
    var vocabCount = Object.create(null);

    function addDoc(d) {
      d.i = docs.length;
      d.ntext = nz(d.text);
      d.ntitle = nz(d.title);
      var tk = tokensOf(d.ntext + ' ' + d.ntitle), seen = Object.create(null), i, t;
      d.tokens = [];
      for (i = 0; i < tk.length; i++) {
        t = tk[i];
        if (!seen[t]) { seen[t] = 1; d.tokens.push(t); vocabCount[t] = (vocabCount[t] || 0) + 1; }
        var v = deAl(t);
        if (v !== t && !seen[v]) { seen[v] = 1; d.tokens.push(v); vocabCount[v] = (vocabCount[v] || 0) + 1; }
      }
      for (i = 0; i < d.tokens.length; i++) {
        t = d.tokens[i];
        (post[t] = post[t] || []).push(d.i);
      }
      var tt = tokensOf(d.ntitle), tseen = Object.create(null);
      d.titleTokens = [];
      for (i = 0; i < tt.length; i++) {
        t = tt[i];
        if (tseen[t]) continue;
        tseen[t] = 1; d.titleTokens.push(t);
        (tpost[t] = tpost[t] || []).push(d.i);
        var v2 = deAl(t);
        if (v2 !== t && !tseen[v2]) { tseen[v2] = 1; d.titleTokens.push(v2); (tpost[v2] = tpost[v2] || []).push(d.i); }
      }
      docs.push(d);
      return d;
    }

    /* --- الدروس (نص الكتاب) --- */
    var L = W.LESSONS || {};
    var keys = Object.keys(L);
    for (var k = 0; k < keys.length; k++) {
      var key = keys[k], it = L[key] || {};
      var subj = String(key).split(':')[0];
      var paras = [];
      function pushPara(txt, page, via) {
        txt = String(txt == null ? '' : txt).trim();
        if (txt.length < 8) return;
        var ss = splitSentences(txt), sentObjs = [];
        for (var si2 = 0; si2 < ss.length; si2++) sentObjs.push({ t: ss[si2], nt: nz(ss[si2]) });
        paras.push({ t: txt, nt: nz(txt), sents: sentObjs,
                     p: page || pageOf(txt) || it.pages || '', via: via || 'book', i: paras.length });
      }
      (it.summary || []).forEach(function (s) { pushPara(s, '', 'book'); });
      (it.keyPoints || []).forEach(function (s) { pushPara(s, '', 'book'); });
      if (it.details && it.details.length) {
        for (var d = 0; d < it.details.length; d++) {
          var sec = it.details[d] || {};
          var pg = pageOf(sec.h) || pageOf(sec.t) || '';
          var body = String(sec.t || '').split(/(?<=[.؟!])\s+/);
          for (var b = 0; b < body.length; b++) pushPara(body[b], pg, 'book');
        }
      }
      var X = (W.EXPLAIN || {})[key];
      if (X) {
        (X.chunks || []).forEach(function (ch) {
          (ch.explain || []).forEach(function (s) { pushPara(s, ch.page || '', 'lesson'); });
        });
        (X.cards || []).forEach(function (c) {
          if (c && c.term && c.meaning) pushPara(c.term + ': ' + c.meaning, pageOf(c.meaning), 'lesson');
        });
        (X.easy || []).forEach(function (s) { pushPara(s, '', 'easy'); });
      }
      var text = [it.title || ''].concat(paras.map(function (p) { return p.t; })).join('\n');
      addDoc({
        kind: 'lesson', src: 'book', key: key, subj: subj,
        title: it.title || key, pages: it.pages || '', unit: it.unit || '',
        page: it.pages || '', paras: paras, text: text,
        where: subjectName(subj) + (it.unit ? ' · ' + it.unit : '') + (it.pages ? ' · ' + it.pages : '')
      });
    }

    /* --- بنك الأسئلة --- */
    var Q = W.QUIZZES || {};
    var sids = Object.keys(Q);
    for (var si = 0; si < sids.length; si++) {
      var sid = sids[si], bag = Q[sid] || {};
      var qs = bag.questions || [];
      var sidReal = bag.subjectId || sid;
      for (var qi = 0; qi < qs.length; qi++) {
        var q = qs[qi] || {};
        var body = [q.q || ''].concat(q.options || []).concat([q.explain || '', q.rubric || '', q.verse || '']).join('. ');
        addDoc({
          kind: 'question', src: 'bank', key: 'q:' + sid + ':' + (qi + 1), subj: sidReal, qidx: qi, qsid: sid,
          title: String(q.q || '').slice(0, 110), pages: '', unit: '',
          page: q.page || '', paras: [{ t: body, p: q.page || '', via: 'bank' }],
          text: body, code: q.stableCode || q.code || '',
          where: subjectName(sidReal) + ' · بنك الأسئلة' + (q.page ? ' · ' + q.page : '')
        });
      }
    }

    /* --- القاموس والمعادلات --- */
    for (var di = 0; di < DICT.items.length; di++) {
      var e = DICT.items[di];
      var bits = [];
      if (e.t === 'element') bits.push('عنصر ' + e.ar, 'الرمز ' + e.sym, 'العدد الذري ' + e.Z,
        'التوزيع الإلكتروني ' + e.shells.join(' '), 'التكافؤ ' + e.val.join(' '));
      else if (e.t === 'group') bits.push('مجموعة ذرية ' + e.ar, 'الرمز ' + e.sym, 'التكافؤ ' + e.val);
      else if (e.t === 'compound') bits.push('مركب ' + e.ar, 'الصيغة ' + e.formula);
      else bits.push('معادلة ' + e.formula, e.kindAr, e.ar);
      var syms = e.formula ? symbolsIn(e.formula) : [];
      for (var s2 = 0; s2 < syms.length; s2++) {
        var el2 = DICT.bySym[nz(syms[s2].sym)];
        if (el2 && el2.ar) bits.push(el2.ar);
      }
      addDoc({
        kind: e.t === 'equation' ? 'equation' : 'dict', src: 'dict',
        key: 'dict:' + (e.sym || e.formula), subj: 'science',
        title: e.ar || e.formula, pages: '', unit: '', page: e.page || '',
        formula: e.formula || '', sym: e.sym || '', entry: e,
        paras: [{ t: bits.join(' — '), p: e.page || '', via: 'dict' }],
        text: bits.join(' — '),
        where: 'قاموس الكيمياء' + (e.page ? ' · الكتاب ' + e.page : ' · برّه أمثلة الكتاب')
      });
    }

    /* --- مفردات مرتبة + دِلاء التقريب (حرف + طول، عشان التقريب يبقى سريع) --- */
    var vocab = Object.keys(vocabCount).sort();
    var lbucket = Object.create(null);
    for (var v = 0; v < vocab.length; v++) {
      var lk = vocab[v].charAt(0) + '|' + vocab[v].length;
      (lbucket[lk] = lbucket[lk] || []).push(vocab[v]);
    }
    IDX = { docs: docs, post: post, tpost: tpost, vocab: vocab, lbucket: lbucket,
            builtAt: Date.now(), lessons: keys.length };
    return IDX;
  }

  /* ==================================================================
     ٤) البحث: تام ← بادئة ← احتواء ← مشابه
     ================================================================== */
  function lowerBound(arr, s) {
    var lo = 0, hi = arr.length;
    while (lo < hi) { var mid = (lo + hi) >> 1; if (arr[mid] < s) lo = mid + 1; else hi = mid; }
    return lo;
  }
  function allowedEdits(w) { return w.length >= 7 ? 2 : (w.length >= 4 ? 1 : 0); }
  /* مسافة تحرير محدودة (مع قلب حرفين) */
  function dist(a, b, max) {
    if (a === b) return 0;
    if (Math.abs(a.length - b.length) > max) return -1;
    var la = a.length, lb = b.length, i, j;
    var prev2 = [], prev = [], cur = [];
    for (j = 0; j <= lb; j++) prev[j] = j;
    for (i = 1; i <= la; i++) {
      cur = [i];
      var best = i;
      for (j = 1; j <= lb; j++) {
        var cost = a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1;
        var v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
        if (i > 1 && j > 1 && a.charAt(i - 1) === b.charAt(j - 2) && a.charAt(i - 2) === b.charAt(j - 1)) {
          var t = prev2[j - 2] + 1;
          if (t < v) v = t;
        }
        cur[j] = v;
        if (v < best) best = v;
      }
      if (best > max) return -1;
      prev2 = prev; prev = cur;
    }
    return prev[lb] <= max ? prev[lb] : -1;
  }

  var W_EXACT = 100, W_PREFIX = 55, W_CONTAINS = 22, W_FUZZY = 9;

  /* فهرس مساعد للقاموس: رمز/صيغة → مستنداتها، وعنصر → المركبات اللي فيه */
  function ensureDictIndex(idx) {
    if (idx.symPost) return idx;
    var sp = Object.create(null), ep = Object.create(null);
    for (var i = 0; i < idx.docs.length; i++) {
      var d = idx.docs[i];
      if (d.src !== 'dict') continue;
      if (d.sym) {
        var sn = nz(d.sym);
        (sp[sn] = sp[sn] || []).push(i);
        (ep[sn] = ep[sn] || []).push(i);
      }
      /* اسم المدخل نفسه: البحث بـ«صوديوم» لازم يطلّع بطاقة الصوديوم الأول */
      if (d.title) {
        var tn = nz(d.title);
        if (tn) (sp[tn] = sp[tn] || []).push(i);
      }
      if (d.formula) {
        var fn = nz(d.formula);
        (sp[fn] = sp[fn] || []).push(i);
        var syms = symbolsIn(d.formula);
        for (var s = 0; s < syms.length; s++) {
          var k = nz(syms[s].sym);
          if (!ep[k]) ep[k] = [];
          if (ep[k].indexOf(i) < 0) ep[k].push(i);
        }
      }
    }
    idx.symPost = sp;
    idx.elPost = ep;
    return idx;
  }

  /* مرور تقريب واحد: بيدوّر في دِلاء (حرف + طول) حوالين طول الكلمة */
  function fuzzyPass(tok, vars, maxE, budget, corr, bump) {
    var seen = Object.create(null), best = null, vi, i;
    for (var step = 0; step <= maxE && budget > 0; step++) {
      for (var sign = -1; sign <= 1 && budget > 0; sign += 2) {
        var dl = step * sign;
        if (step === 0 && sign > 0) continue;
        for (vi = 0; vi < vars.length && budget > 0; vi++) {
          var v = vars[vi];
          var pool = (budget > 0) ? (IDXCUR.lbucket[v.charAt(0) + '|' + (v.length + dl)] || []) : [];
          for (i = 0; i < pool.length && i < 400 && budget > 0; i++) {
            var cand = pool[i];
            if (seen[cand] || cand === v) continue;
            seen[cand] = 1;
            budget--;
            var dd = dist(v, cand, maxE);
            if (dd < 0 || dd === 0) continue;
            corr[cand] = (corr[cand] || 0) + 1;
            if (!best || cand.length < best.length) best = cand;
            var arr = IDXCUR.post[cand];
            if (arr) for (var m = 0; m < arr.length; m++) bump(arr[m], W_FUZZY, 1, tok);
            /* الاسم/العنوان اللي قرّب من الكلمة أهم من أي نص تاني */
            var sarr = IDXCUR.symPost[cand];
            if (sarr) for (var m3 = 0; m3 < sarr.length; m3++) bump(sarr[m3], 240, 4, tok);
            var tarr = IDXCUR.tpost[cand];
            if (tarr) for (var m2 = 0; m2 < tarr.length; m2++) bump(tarr[m2], 120, 4, tok);
          }
        }
      }
    }
    return best;
  }

  var IDXCUR = null;
  function search(query, opts) {
    opts = opts || {};
    var t0 = Date.now();
    var idx = ensureDictIndex(build());
    IDXCUR = idx;
    var nq = nz(query);
    var qt = contentTokens(nq);
    var res = {
      query: query, nq: nq, tokens: qt, hits: [], total: 0, corpus: idx.docs.length,
      fuzzy: false, corrections: [], fuzzyTokens: [], ms: 0, empty: false
    };
    if (!qt.length) { res.empty = true; res.ms = Date.now() - t0; return res; }

    var acc = Object.create(null);
    var corr = Object.create(null);

    function bump(di, w, tier, tok) {
      var a = acc[di];
      if (!a) { a = acc[di] = { score: 0, tier: 0, hits: Object.create(null), matched: 0 }; }
      a.score += w;
      if (tier > a.tier) a.tier = tier;
      if (tok && !a.hits[tok]) { a.hits[tok] = 1; a.matched++; }
    }
    function variantsOf(t) {
      var out = [t], d = deAl(t), i;
      if (d !== t) out.push(d);
      if (('\u0627\u0644' + d) !== t) out.push('\u0627\u0644' + d);
      var cv = colloqVariants(t);
      for (i = 0; i < cv.length; i++) {
        out.push(cv[i]);
        var cd = deAl(cv[i]);
        if (cd !== cv[i]) out.push(cd);
      }
      return out;
    }

    for (var qi = 0; qi < qt.length; qi++) {
      var tok = qt[qi], vars = variantsOf(tok), vi, v, arr, i;
      var tokenMatched = false, tokenDocs = 0;

      /* ١) مطابقة تامة في النص وفي العنوان */
      for (vi = 0; vi < vars.length; vi++) {
        v = vars[vi];
        arr = idx.post[v];
        if (arr) { tokenMatched = true; tokenDocs += arr.length; for (i = 0; i < arr.length; i++) bump(arr[i], vi === 0 ? W_EXACT : W_EXACT * 0.9, 3, tok); }
        arr = idx.tpost[v];
        if (arr) { tokenMatched = true; for (i = 0; i < arr.length; i++) bump(arr[i], 130, 4, tok); }
      }

      /* ٢) الرمز أو الصيغة بالحرف: Al / Al2O3 / Na */
      for (vi = 0; vi < vars.length; vi++) {
        v = vars[vi];
        arr = idx.symPost[v];
        if (arr) { tokenMatched = true; for (i = 0; i < arr.length; i++) bump(arr[i], 240, 4, tok); }
        arr = idx.elPost[v];
        if (arr) for (i = 0; i < arr.length; i++) bump(arr[i], 95, 3, tok);
      }

      /* ٣) بادئة */
      if (tok.length >= 2) {
        for (vi = 0; vi < vars.length; vi++) {
          v = vars[vi];
          var at = lowerBound(idx.vocab, v), n = 0;
          while (at < idx.vocab.length && n < 400 && idx.vocab[at].indexOf(v) === 0) {
            if (idx.vocab[at] !== v) {
              arr = idx.post[idx.vocab[at]];
              if (arr) { tokenMatched = true; for (i = 0; i < arr.length; i++) bump(arr[i], W_PREFIX, 3, tok); }
            }
            at++; n++;
          }
        }
      }

      /* ٤) احتواء داخل الكلمة — بس لو التام والبادئة ما جابوش حاجة كفاية */
      if (tok.length >= 3 && tokenDocs < 40) {
        var hits = 0;
        for (i = 0; i < idx.vocab.length && hits < 200; i++) {
          var w = idx.vocab[i];
          if (w.length < tok.length || w.indexOf(tok) <= 0) continue;
          hits++;
          tokenMatched = true;
          arr = idx.post[w];
          for (var j = 0; j < arr.length; j++) bump(arr[j], W_CONTAINS, 3, tok);
        }
      }

      /* ٥) تقريب — بس للكلمة اللي ملقيتش أي مطابقة.
         مرحلتين: غلطة واحدة الأول (أغلب الأخطاء)، وبعدها غلطتين بسقف أصغر،
         وبنبدأ بأقرب طول للكلمة عشان الكلمة الغريبة ما تعلقش الكتابة. */
      var maxE = allowedEdits(tok);
      if (!tokenMatched && maxE > 0) {
        var fixed = fuzzyPass(tok, vars, 1, 2200, corr, bump);
        if (!fixed && maxE >= 2) fixed = fuzzyPass(tok, vars, 2, 1200, corr, bump);
        if (fixed) { res.fuzzyTokens.push(tok); res.fuzzy = true; }
      }
    }

    var need = qt.length > 1 ? Math.ceil(qt.length * 0.5) : 1;
    var out = [], phrase = nq;
    for (var di in acc) {
      var a = acc[di], doc = idx.docs[di];
      if (a.matched < need) continue;
      if (opts.kind && doc.kind !== opts.kind) continue;
      if (opts.subjectId && doc.subj !== opts.subjectId) continue;
      var cov = a.matched / qt.length;
      var score = a.score * (0.55 + 0.45 * cov);
      var tier = a.tier;
      if (phrase.length >= 4 && doc.ntext.indexOf(phrase) >= 0) { score += 260; tier = 4; }
      score -= Math.min(24, Math.floor(doc.text.length / 900));
      if (doc.kind === 'lesson') score += 12;
      out.push({ doc: doc, score: score, tier: tier, matched: a.matched });
    }
    out.sort(function (x, y) {
      if (y.tier !== x.tier) return y.tier - x.tier;
      return y.score - x.score;
    });
    res.total = out.length;
    res.hits = out.slice(0, opts.limit || 40);
    for (var h = 0; h < res.hits.length; h++) res.hits[h].snippet = snippetOf(res.hits[h].doc, qt);
    if (res.fuzzy) {
      var cands = Object.keys(corr).sort(function (x, y) { return corr[y] - corr[x] || x.length - y.length; });
      for (var c = 0; c < cands.length && res.corrections.length < 3; c++) {
        if (cands[c].length >= 3) res.corrections.push(cands[c]);
      }
    }
    res.ms = Date.now() - t0;
    return res;
  }

  function snippetOf(doc, qt) {
    var best = null, bestScore = -1, i, j;
    var list = doc.paras && doc.paras.length ? doc.paras : [{ t: doc.text, p: doc.page }];
    for (i = 0; i < list.length; i++) {
      var nt = nz(list[i].t), sc = 0;
      for (j = 0; j < qt.length; j++) {
        if (nt.indexOf(qt[j]) >= 0) sc += 3;
        else if (deAl(qt[j]) !== qt[j] && nt.indexOf(deAl(qt[j])) >= 0) sc += 2;
      }
      if (sc > bestScore) { bestScore = sc; best = list[i]; }
    }
    var s = (best ? best.t : doc.text) || '';
    if (s.length > 240) {
      var cut = s.slice(0, 240);
      var sp = cut.lastIndexOf(' ');
      s = (sp > 120 ? cut.slice(0, sp) : cut) + '…';
    }
    return { text: s, page: (best && best.p) || doc.page || '', via: (best && best.via) || 'book',
             pi: (best && typeof best.i === 'number') ? best.i : 0 };
  }

  /* ==================================================================
     ٥) فهم السؤال: كلمات الزيادة، الكيان، نوع السؤال، والجواب
     ================================================================== */
  var QWORDS = ['يعني ايه', 'يعني ايش', 'ايه معني', 'ما معني', 'ايه هو', 'ايه هي', 'ما هو', 'ما هي',
    'من هو', 'من هي', 'مين هو', 'مين هي', 'الفرق بين', 'في اي درس', 'اي درس', 'فين درس',
    'امتي', 'متي', 'ليه', 'لماذا', 'كام', 'كم عدد', 'اذكر', 'عددي', 'عرف', 'وضح', 'اشرح',
    'فسر', 'قارن', 'اكتب', 'احسب', 'قولي', 'قوليلي', 'هات', 'ابحث', 'دور', 'هل', 'ممكن',
    'ماذا', 'ايه', 'ايش', 'مين', 'فين', 'يعني', 'معني', 'تعريف', 'بقى', 'ترى', 'سؤال'];
  var FILLER_WORDS = ('ايه ايش يعني معني ما ماذا هو هي هم فين امتي متي ليه لماذا كام كم اذكر عددي عدد عرف وضح اشرح فسر قارن اكتب احسب قولي قوليلي هات هل ممكن ترى بقى من علي عن الي مع اللي الذي التي ده دي هذا هذه ذلك تلك سؤال مين').split(' ');
  var FILLER_SET = {};
  FILLER_WORDS.forEach(function (w) { FILLER_SET[nz(w)] = 1; });

  function stripFillers(nq) {
    var s = ' ' + nq + ' ';
    var qs = QWORDS.slice().sort(function (a, b) { return b.length - a.length; });
    for (var i = 0; i < qs.length; i++) {
      var w = nz(qs[i]);
      s = s.split(' ' + w + ' ').join(' ');
    }
    var parts = s.split(' '), keep = [];
    for (var j = 0; j < parts.length; j++) {
      var p = parts[j];
      if (!p) continue;
      if (FILLER_SET[p]) continue;
      keep.push(p);
    }
    return keep.join(' ').trim();
  }

  var QUESTION_WORDS = ('ايه ايش يعني معني ماذا ما هو هي فين امتي متي ليه لماذا كام كم عدد اذكر عددي عرف وضح اشرح فسر قارن اكتب احسب قولي هات هل مين مينه ازاي ازاى الفرق بين اكبر اصغر انواع ادوات خصائص شروط اركان علامات').split(' ');
  function isQuestion(nq) {
    var parts = nq.split(' ');
    for (var i = 0; i < parts.length; i++) if (QUESTION_WORDS.indexOf(parts[i]) >= 0) return true;
    return false;
  }

  var TYPES = [
    { t: 'symbol',   re: /(^| )رمز( |$)|رمز العنصر|الرمز الكيميائي/ },
    { t: 'atomic',   re: /عدد ذري|العدد الذري|عدد الالكترونات|الالكترونات|توزيع الكتروني|المستوي الاخير|مستوي الطاقه/ },
    { t: 'valency',  re: /تكافو/ },
    { t: 'formula',  re: /صيغه|صيغتها|صيغته|صيغه المركب/ },
    { t: 'equation', re: /معادله|اكتب معادله|معادله تفاعل/ },
    { t: 'compare',  re: /الفرق بين|ايه الفرق|قارن|الفرق/ },
    { t: 'reason',   re: /(^| )ليه( |$)|لماذا|اسباب|سبب|علشان ايه|عشان ايه|بسبب ايه|ازاي بيحصل/ },
    { t: 'when',     re: /(^| )امتي( |$)|(^| )متي( |$)|في اي وقت|في اي زمن|في اي عصر|سنه كام|في عهد|عصر ايه/ },
    { t: 'where',    re: /(^| )فين( |$)|في اي درس|اي درس|مكان الدرس|في انهي درس/ },
    { t: 'count',    re: /(^| )كام( |$)|(^| )كم( |$)|كم عدد/ },
    { t: 'list',     re: /(^| )اذكر( |$)|عددي|انواع|امثله|ادوات|خصائص|شروط|اركان|علامات|مظاهر|صور|مراحل|اسباب|قواعد/ },
    { t: 'who',      re: /(^| )مين( |$)|من هو|من هي|من هم/ },
    { t: 'definition', re: /يعني ايه|يعني ايش|تعريف|ما هو|ما هي|ايه هو|ايه هي|عرف|وضح|اشرح|فسر|مفهوم|معني/ },
    { t: 'name',     re: /اسم العنصر|اسم المركب|ايه اسم|ده ايه|ايه ده|معني الرمز|اسمه ايه|اسمها ايه/ }
  ];
  function classify(nq) {
    for (var i = 0; i < TYPES.length; i++) if (TYPES[i].re.test(nq)) return TYPES[i].t;
    return 'fact';
  }

  var MARKERS = {
    reason: ['لان', 'بسبب', 'نتيجه', 'يودي', 'لذلك', 'حتي', 'لكي', 'كي', 'من اجل', 'يرجع', 'السبب', 'عشان', 'بيتوقف علي', 'بسبب'],
    when: ['عندما', 'عند', 'اذا', 'بعد', 'قبل', 'اثناء', 'حين', 'منذ', 'بمجرد', 'فورا', 'عصر', 'سنه', 'عام', 'وقت', 'نتيجه'],
    definition: ['هو', 'هي', 'يعرف', 'تعريف', 'يعني', 'يقصد', 'عباره عن', 'بانه', 'بانها', 'اسمها', 'اسمه'],
    list: ['اولا', 'ثانيا', 'ثالثا', 'رابعا', 'انواع', 'منها', 'مثل', 'ادوات', 'خصائص', 'شروط', 'اركان', 'علامات'],
    count: ['عدد', 'كام', 'كم'],
    compare: ['بينما', 'اما', 'في حين', 'بخلاف', 'بين', 'والفرق'],
    who: ['هو', 'هي', 'اسمه', 'ولد', 'تولي', 'كان'],
    where: [],
    fact: []
  };

  function arNum(n) {
    var d = '٠١٢٣٤٥٦٧٨٩', s = String(n), out = '';
    for (var i = 0; i < s.length; i++) {
      var c = s.charAt(i), k = '0123456789'.indexOf(c);
      out += k >= 0 ? d.charAt(k) : c;
    }
    return out;
  }

  /* --- استخراج الكيان من السؤال --- */
  function findEntities(raw, nq) {
    var found = [], seen = {};
    function take(it, len, how) {
      if (!it) return;
      var id = (it.t || '') + '|' + (it.sym || '') + '|' + (it.formula || '') + '|' + it.ar;
      if (seen[id]) return;
      seen[id] = 1;
      found.push({ it: it, len: len, how: how });
    }
    /* ١) رموز وصيغ لاتينية في السؤال نفسه */
    var latin = String(raw || '').match(/[A-Za-z][A-Za-z0-9\u2080-\u2089\u2070-\u2079]*/g) || [];
    for (var i = 0; i < latin.length; i++) {
      var key = nz(latin[i]);
      if (DICT.byFormula[key]) take(DICT.byFormula[key], key.length + 6, 'formula');
      else if (DICT.bySym[key]) take(DICT.bySym[key], key.length + 4, 'symbol');
    }
    /* ٢) أسماء عربية — بكلمة كاملة، مش جوّا كلمة تانية
       (عشان «حمض الكبريتيك» مايتحسبش «كبريت»). */
    var toks = nq.split(' '), tokset = Object.create(null);
    for (var tk = 0; tk < toks.length; tk++) {
      var t0 = toks[tk];
      tokset[t0] = 1;
      tokset[deAl(t0)] = 1;
      if (/^[\u0648\u0628\u0644\u0641\u0643]/.test(t0)) {
        var cut = t0.slice(1);
        tokset[cut] = 1;
        tokset[deAl(cut)] = 1;
      }
      /* «للأكسجين» = ل + ال + أكسجين */
      if (/^\u0644\u0644/.test(t0)) tokset[t0.slice(2)] = 1;
      if (/^[\u0648\u0628\u0644\u0641\u0643]\u0627\u0644/.test(t0)) tokset[t0.slice(3)] = 1;
    }
    var names = DICT.items.slice().sort(function (a, b) { return nz(b.ar || '').length - nz(a.ar || '').length; });
    for (var j = 0; j < names.length; j++) {
      var nm = nz(names[j].ar || '');
      if (nm.length < 3) continue;
      if (tokset[nm] || tokset[deAl(nm)]) { take(names[j], nm.length, 'name'); continue; }
      /* اسم مركب من كلمتين أو أكتر: بنقارن العبارة كلها */
      if (nm.indexOf(' ') >= 0 && (' ' + nq + ' ').indexOf(' ' + nm + ' ') >= 0) { take(names[j], nm.length, 'name'); continue; }
      var dn = deAl(nm);
      if (dn !== nm && (' ' + nq + ' ').indexOf(' ' + dn + ' ') >= 0) take(names[j], dn.length - 1, 'name');
    }
    /* ٣) تقريب على أسماء القاموس: «الصوديم» → الصوديوم */
    if (!found.length) {
      var bestIt = null, bestD = 99, bestFrom = '', bestTo = '';
      for (var fi = 0; fi < DICT.items.length; fi++) {
        var it2 = DICT.items[fi], nm2 = nz(it2.ar || '');
        if (nm2.length < 4 || nm2.indexOf(' ') >= 0) continue;
        for (var qi = 0; qi < toks.length; qi++) {
          var candsT = [toks[qi], deAl(toks[qi])], ci;
          if (candsT[0] !== candsT[1]) candsT.push(candsT[1]);
          for (ci = 0; ci < candsT.length; ci++) {
            var tv = candsT[ci], maxE = Math.min(1, allowedEdits(tv));
            if (maxE < 1 || Math.abs(tv.length - nm2.length) > 1) continue;
            var dd2 = dist(tv, nm2, maxE);
            if (dd2 > 0 && dd2 < bestD) { bestD = dd2; bestIt = it2; bestFrom = toks[qi]; bestTo = nm2; }
          }
        }
      }
      if (bestIt) found.push({ it: bestIt, len: bestTo.length, how: 'fuzzy', from: bestFrom, to: bestTo });
    }
    found.sort(function (a, b) { return b.len - a.len; });
    return found;
  }

  /* --- جواب من القاموس (مصدر منفصل، برّه نص الكتاب) --- */
  var DICT_NOTE = 'قاموس الكيمياء: الرموز وأسماء العناصر زي كتاب الطالب ص٦، والأعداد الذرية والتوزيع الإلكتروني من PubChem (مرجع خارجي مش من نص الكتاب).';
  function def(ar) {
    ar = String(ar || '');
    if (ar.indexOf(' ') >= 0) return ar;              /* المركبات: الاسم فيه «ال» جوّاه */
    return (ar.indexOf('\u0627\u0644') === 0) ? ar : ('\u0627\u0644' + ar);
  }
  function dictAnswer(ent, type, rawQ) {
    var it = ent.it, items = [], headline = '', note = DICT_NOTE;
    if (it.t === 'element') {
      if (type === 'symbol') { headline = 'رمز ' + def(it.ar) + ' هو ' + it.sym; items.push({ text: it.sym, ltr: true, label: 'الرمز' }); }
      else if (type === 'atomic') {
        headline = 'العدد الذري: ' + arNum(it.Z) + ' (' + def(it.ar) + ')';
        items.push({ text: arNum(it.Z), label: 'العدد الذري' });
        items.push({ text: it.shells.join('، '), label: 'التوزيع الإلكتروني' });
      } else if (type === 'valency') {
        headline = 'تكافؤ ' + def(it.ar) + ': ' + it.val.join('، ');
        items.push({ text: it.val.join('، '), label: 'التكافؤ' });
      } else if (type === 'name') {
        headline = it.sym + ' = ' + it.ar;
        items.push({ text: it.sym, ltr: true, label: 'الرمز' });
        items.push({ text: it.ar, label: 'الاسم' });
      } else {
        headline = def(it.ar) + ' — ' + it.sym;
        items.push({ text: it.sym, ltr: true, label: 'الرمز' });
        items.push({ text: arNum(it.Z), label: 'العدد الذري' });
        items.push({ text: it.shells.join('، '), label: 'التوزيع الإلكتروني' });
        items.push({ text: it.val.join('، '), label: 'التكافؤ' });
      }
      if (it.page) note += ' ومكانه في الكتاب: ' + it.page + '.';
      if (ent.how === 'fuzzy') note = 'قرّبت: قريت «' + ent.from + '» على إنها «' + ent.to + '». ' + note;
      return { state: 'answer', source: 'dict', type: type, q: rawQ, headline: headline,
               sourceLabel: 'قاموس الكيمياء — برّه نص الكتاب', items: items, note: note,
               links: it.page ? [{ label: 'افتح درس الوحدة الأولى (العلوم)', lesson: 'science:0:0' }] : [] };
    }
    if (it.t === 'group') {
      headline = it.ar + ' (' + it.sym + ') — التكافؤ ' + arNum(it.val);
      items.push({ text: it.sym, ltr: true, label: 'الرمز' });
      items.push({ text: arNum(it.val), label: 'التكافؤ' });
      return { state: 'answer', source: 'dict', type: type, q: rawQ, headline: headline,
               sourceLabel: 'قاموس الكيمياء — برّه نص الكتاب', items: items, note: note, links: [] };
    }
    if (it.t === 'compound') {
      if (type === 'formula') {
        headline = 'صيغة ' + it.ar + ' هي ' + it.formula;        items.push({ text: it.formula, ltr: true, label: 'الصيغة' });
      } else if (type === 'name') {
        headline = it.formula + ' = ' + it.ar;
        items.push({ text: it.formula, ltr: true, label: 'الصيغة' });
        items.push({ text: it.ar, label: 'الاسم' });
      } else {
        headline = it.ar + ' — ' + it.formula;
        items.push({ text: it.formula, ltr: true, label: 'الصيغة' });
      }
      var nn = DICT_NOTE;
      if (it.book) nn += ' والمركب ده من أمثلة الكتاب نفسه: ' + it.page + '.';
      else nn += ' والمركب ده مش من أمثلة الكتاب — أقرب مثال في الكتاب لنفس القاعدة: أكسيد الماغنسيوم MgO (ص٤).';
      return { state: 'answer', source: 'dict', type: type, q: rawQ, headline: headline,
               sourceLabel: 'قاموس الكيمياء — برّه نص الكتاب', items: items, note: nn,
               links: [{ label: 'افتح درس التفاعلات (العلوم)', lesson: 'science:0:0' }] };
    }
    /* معادلة */
    headline = it.ar;
    items.push({ text: it.eq, ltr: true, label: 'المعادلة' });
    items.push({ text: it.eqKind, label: 'نوع التفاعل' });
    return { state: 'answer', source: 'book', type: type, q: rawQ, headline: headline,
             sourceLabel: 'من الكتاب — معادلات الدرس ' + (it.page || ''),
             items: items, note: 'نص المعادلة زي ما ورد في الكتاب نفسه.', links: [{ label: 'افتح درس التفاعلات (العلوم)', lesson: 'science:0:0' }] };
  }

  /* --- إجابة معادلة من نص الكتاب بمطابقة رموز السؤال --- */
  function equationAnswer(rawQ, nq) {
    var best = null, bestScore = 0;
    for (var i = 0; i < EQUATIONS.length; i++) {
      var eq = EQUATIONS[i], syms = symbolsIn(eq.eq), sc = 0;
      for (var s = 0; s < syms.length; s++) {
        var el = DICT.bySym[nz(syms[s].sym)];
        if (!el) continue;
        if (nq.indexOf(nz(el.ar)) >= 0) sc += 3;
        if ((' ' + nq + ' ').indexOf(' ' + nz(el.sym) + ' ') >= 0) sc += 2;
      }
      if (nq.indexOf(nz(eq.kind)) >= 0) sc += 2;
      if (sc > bestScore) { bestScore = sc; best = eq; }
    }
    if (!best || bestScore < 3) return null;
    return { state: 'answer', source: 'book', type: 'equation', q: rawQ,
      headline: best.what,
      sourceLabel: 'من الكتاب — ' + best.page + ' (نص المعادلة زي ما ورد)',
      items: [{ text: best.eq, ltr: true, label: 'المعادلة', page: best.page }, { text: best.kind, label: 'نوع التفاعل', page: best.page }],
      note: 'المعادلة منقولة من نص الكتاب، مش مؤلَّفة.', links: [{ label: 'افتح درس التفاعلات (العلوم)', lesson: 'science:0:0' }] };
  }

  /* --- استخراج جواب من نص الدروس --- */
  function countMarkers(nts, list) {
    var n = 0;
    for (var i = 0; i < list.length; i++) if (nts.indexOf(list[i]) >= 0) n++;
    return n;
  }
  var SYN = {
    'علامات': ['ملاحظات', 'علامه', 'ادله', 'دليل'],
    'ملاحظات': ['علامات', 'دليل'],
    'نوع': ['انواع', 'اقسام', 'قسم'],
    'انواع': ['نوع', 'اقسام'],
    'اسباب': ['سبب', 'بسبب', 'نتيجه'],
    'شروط': ['شرط'],
    'اركان': ['ركن'],
    'خصائص': ['خاصيه', 'صفات'],
    'مكونات': ['عناصر', 'اجزاء'],
    'ناتج': ['نواتج', 'ينتج', 'ناتجه'],
    'نواتج': ['ناتج', 'ينتج'],
    'خطوات': ['مراحل', 'خطوه'],
    'مراحل': ['خطوات'],
    'قانون': ['قاعده'],
    'تعريف': ['معني', 'مفهوم'],
    'امثله': ['مثال', 'منها'],
    'مثال': ['امثله'],
    'صور': ['شكل', 'اشكال'],
    'مظاهر': ['اثار', 'علامات']
  };
  function matchVariants(t) {
    var out = [t], d = deAl(t), i;
    if (d !== t) out.push(d);
    if (/^\u0644\u0644/.test(t)) out.push('\u0627\u0644' + t.slice(2));
    if (/^[\u0648\u0628\u0644\u0641\u0643]\u0627\u0644/.test(t)) out.push('\u0627\u0644' + t.slice(3));
    var cv = colloqVariants(t);
    for (i = 0; i < cv.length; i++) { out.push(cv[i]); out.push(deAl(cv[i])); }
    return out;
  }
  function tokenHit(nts, t) {
    var vs = matchVariants(t), i;
    for (i = 0; i < vs.length; i++) {
      var v = vs[i];
      if (v.length <= 2) { if ((' ' + nts + ' ').indexOf(' ' + v + ' ') >= 0) return 3; continue; }
      if (nts.indexOf(v) >= 0) return 3;
    }
    var syn = SYN[t];
    if (syn) {
      for (i = 0; i < syn.length; i++) if (nts.indexOf(syn[i]) >= 0) return 2;
    }
    return 0;
  }

  /* تكرار الكلمة في المحتوى: الكلمة النادرة هي اللي بتحمل معنى السؤال،
     فلو النادرة مش موجودة في الجملة يبقى الجملة دي مش جواب. */
  var DF = null;
  function dfOf(t) {
    if (!DF) {
      DF = Object.create(null);
      var idx = build();
      for (var k in idx.post) DF[k] = idx.post[k].length;
    }
    var v = DF[t];
    if (v == null) v = DF[deAl(t)];
    return v == null ? 0 : v;
  }
  function keyTokens(qt) {
    var out = [];
    for (var i = 0; i < qt.length; i++) {
      if (qt[i].length < 3) continue;
      var df = dfOf(qt[i]);
      if (df > 0 && df <= 150) out.push(qt[i]);
    }
    return out;
  }

  function bookCandidates(nq, qt, type, hits, relax) {
    var keys = relax ? [] : keyTokens(qt);
    var cands = [];
    var lessons = [];
    for (var i = 0; i < hits.length && lessons.length < 8; i++) {
      if (hits[i].doc.kind === 'lesson') lessons.push({ doc: hits[i].doc, rank: lessons.length });
    }
    for (var li = 0; li < lessons.length; li++) {
      var doc = lessons[li].doc, rankBonus = (8 - lessons[li].rank) * 1.2;
      var paras = doc.paras || [];
      for (var pi = 0; pi < paras.length; pi++) {
        var para = paras[pi];
        var sents = para.sents;
        if (!sents) {
          var raw = splitSentences(para.t);
          sents = [];
          for (var si0 = 0; si0 < raw.length; si0++) sents.push({ t: raw[si0], nt: nz(raw[si0]) });
          para.sents = sents;
        }
        for (var si = 0; si < sents.length; si++) {
          var s = sents[si].t, nts = sents[si].nt;
          var cov = 0, got = 0;
          for (var q = 0; q < qt.length; q++) {
            var h = tokenHit(nts, qt[q]);
            if (h) { cov += h / 3; got++; }
          }
          if (qt.length && got < (relax ? 1 : Math.ceil(Math.min(qt.length, 5) * 0.6))) continue;
          if (keys.length) {
            var miss = 0;
            for (var kk2 = 0; kk2 < keys.length; kk2++) if (!tokenHit(nts, keys[kk2])) miss++;
            if (miss > Math.floor(keys.length * 0.3)) continue;
          }
          cov = Math.min(1, got / Math.min(qt.length, 5));
          var mk = countMarkers(nts, MARKERS[type] || []);
          var numHit = /[0-9]/.test(nts) || /(^| )(واحد|اثنان|اثنين|ثلاثه|اربعه|خمسه|سته|سبعه|ثمانيه|تسعه|عشره|عشر|مئه|الف)( |$)/.test(nts);
          if (type === 'count' && numHit) mk = Math.max(mk, 1);
          if (type === 'list') {
            var commas = (s.match(/،/g) || []).length;
            if (commas >= 3 || s.indexOf(':') >= 0) mk = Math.max(mk, 1);
          }
          var sc = cov * 10 + Math.min(3, mk) * 2.2 + rankBonus;
          if (para.via === 'book') sc += 2.2;
          else if (para.via === 'easy') sc -= 0.8;
          if (para.p || pageOf(s)) sc += 1.2;
          if (type === 'count' && (/[0-9]/.test(nts) || /(^| )(واحد|اثنان|اثنين|ثلاثه|اربعه|خمسه|سته|سبعه|ثمانيه|تسعه|عشره|عشر|مئه|الف)( |$)/.test(nts))) sc += 2.5;
          if (type === 'definition' && mk > 0) sc += 2.5;
          /* «X هو ...» صيغة تعريف مباشرة: الكلمة اللي في السؤال ملزوقة في علامة تعريف */
          if (type === 'definition' || type === 'who' || type === 'fact') {
            for (var dq = 0; dq < qt.length; dq++) {
              var ti = nts.indexOf(qt[dq]);
              if (ti < 0) continue;
              var after = nts.slice(ti + qt[dq].length, ti + qt[dq].length + 26);
              if (/(^| )(هو|هي|يعني|يقصد|عباره عن|بان|تعريف)( |$)/.test(after)) { sc += 4.5; break; }
            }
          }
          if (type === 'when' && mk === 0) continue;
          if (type === 'reason' && mk === 0) continue;
          if (type === 'count' && !numHit) continue;
          if (type === 'when') sc += Math.min(3, mk) * 1.3;
          if (type === 'reason') sc += Math.min(3, mk) * 1.3;
          if (/اهداف الدرس|^اهداف/.test(nts)) sc -= 2.6;
          if (type === 'compare') {
            var both = 0;
            for (var q2 = 0; q2 < qt.length; q2++) if (nts.indexOf(qt[q2]) >= 0) both++;
            if (both >= 2) sc += 2.5;
          }
          cands.push({ text: s, page: para.p || pageOf(s) || doc.pages, via: para.via,
                       doc: doc, score: sc, cov: cov, marker: mk, nts: nts });
        }
      }
    }
    cands.sort(function (a, b) { return b.score - a.score; });
    /* شيل التكرار القريب */
    var out = [];
    for (var c = 0; c < cands.length; c++) {
      var dup = false;
      for (var o = 0; o < out.length; o++) {
        if (out[o].nts === cands[c].nts) { dup = true; break; }
        if (!relax && out[o].doc.key === cands[c].doc.key && out[o].score - cands[c].score < 1.2) { dup = true; break; }
      }
      if (!dup) out.push(cands[c]);
      if (out.length >= (relax ? 10 : 3)) break;
    }
    return out;
  }

  var TH = 0.60;
  /* تغطية بمجموعة جمل: بنختار أقل عدد جمل من نفس الدرس يغطّي كل كلمات السؤال */
  function coverPick(list, qt) {
    var cover = Object.create(null), picked = [], n = 0, i, j;
    for (i = 0; i < list.length && n < qt.length; i++) {
      var c = list[i], added = 0;
      for (j = 0; j < qt.length; j++) {
        if (cover[qt[j]]) continue;
        if (tokenHit(c.nts, qt[j])) { cover[qt[j]] = 1; added++; }
      }
      if (added) { picked.push(c); n += added; }
    }
    return { picked: picked, cov: qt.length ? n / qt.length : 0 };
  }

  function answerState(nq, qt, type, hits, rawQ) {
    var cands = bookCandidates(nq, qt, type, hits, type === 'compare');
    if (!cands.length) return null;
    var best = cands[0], conf, strong;
    if (type === 'compare' && qt.length >= 2) {
      var groups = Object.create(null), k, i;
      for (i = 0; i < cands.length; i++) (groups[cands[i].doc.key] = groups[cands[i].doc.key] || []).push(cands[i]);
      var bestG = null, bestCov = -1;
      for (k in groups) {
        var pk = coverPick(groups[k].slice(0, 6), qt);
        var sc = pk.cov * 10 + (groups[k][0].score || 0) * 0.15;
        if (sc > bestCov) { bestCov = sc; bestG = pk; }
      }
      if (bestG && bestG.picked.length) {
        cands = bestG.picked;
        best = cands[0];
        var mk2 = best.marker > 0 ? 1 : 0;
        conf = 0.55 * bestG.cov + 0.30 * mk2 + 0.15 * 0.8;
        strong = conf >= TH && bestG.cov >= 0.9;
        return { cands: cands, conf: conf, strong: strong, best: best };
      }
    }
    var second = cands[1] ? cands[1].score : best.score * 0.6;
    var margin = best.score > 0 ? Math.min(1, (best.score - second * 0.75) / (best.score || 1)) : 0;
    conf = 0.55 * Math.min(1, best.cov) + 0.30 * (best.marker > 0 ? 1 : 0) + 0.15 * margin;
    strong = conf >= TH && best.cov >= 0.6;
    return { cands: cands, conf: conf, strong: strong, best: best };
  }

  function nearestOf(hits, n) {
    var out = [];
    for (var i = 0; i < hits.length && out.length < (n || 3); i++) {
      var h = hits[i];
      out.push({ title: h.doc.title, where: h.doc.where, page: h.doc.page,
                 lesson: h.doc.kind === 'lesson' ? h.doc.key : '',
                 subjectId: h.doc.subj, kind: h.doc.kind,
                 text: (h.snippet && h.snippet.text) || '' });
    }
    return out;
  }

  function ask(query) {
    var t0 = Date.now();
    var raw = String(query == null ? '' : query);
    var nq = nz(raw);
    var qt = contentTokens(stripFillers(nq));
    var type = classify(nq);
    var core = stripFillers(nq);
    var res = search(core || nq, { limit: 40 });
    var out = { q: raw, type: type, state: 'none', source: 'book', items: [], chips: [],
                nearest: [], note: '', ms: 0, results: res };
    if (!nq) { out.state = 'empty'; out.ms = Date.now() - t0; return out; }

    var ents = findEntities(raw, nq);
    var question = isQuestion(nq) || (type !== 'fact' && type !== 'name');
    out.type = type;
    if (type === 'where') {
      var keep = [];
      for (var wq = 0; wq < qt.length; wq++) {
        if (qt[wq] === 'درس' || qt[wq] === 'دروس' || qt[wq] === 'الدرس' || qt[wq] === 'مكان') continue;
        keep.push(qt[wq]);
      }
      if (keep.length) qt = keep;
    }

    /* لو مش سؤال: بنجاوب بس لو الاستعلام نفسه اسم/رمز/صيغة من القاموس.
       غير كده ده بحث عادي، والنتايج هي اللي بتتكلم. */
    var wholeEntity = false;
    if (ents.length) {
      var it0 = ents[0].it;
      var cands = [nz(it0.ar || ''), nz(it0.sym || ''), nz(it0.formula || '')];
      for (var w = 0; w < cands.length; w++) {
        var kk = cands[w];
        if (!kk) continue;
        if (kk === nq || deAl(kk) === deAl(nq)) { wholeEntity = true; break; }
        if ((' ' + nq + ' ').indexOf(' ' + kk + ' ') >= 0 && nq.length <= kk.length + 5) { wholeEntity = true; break; }
      }
    }
    if (!question && !wholeEntity) {
      out.state = 'search';
      out.ms = Date.now() - t0;
      return out;
    }
    if (!question && wholeEntity && type === 'fact') { type = 'name'; out.type = type; }

    /* ١) أنواع القاموس */
    if (type === 'symbol' || type === 'atomic' || type === 'valency' || type === 'formula' ||
        type === 'name' || type === 'equation') {
      var el = null, i;
      if (type === 'symbol') {
        for (i = 0; i < ents.length; i++) if (ents[i].it.t === 'element' || ents[i].it.t === 'group') { el = ents[i]; break; }
        if (!el) for (i = 0; i < ents.length; i++) if (ents[i].it.t === 'compound') { el = ents[i]; break; }
      } else if (type === 'formula') {
        for (i = 0; i < ents.length; i++) if (ents[i].it.t === 'compound') { el = ents[i]; break; }
        if (!el) for (i = 0; i < ents.length; i++) if (ents[i].it.t === 'element') { el = ents[i]; break; }
      } else if (type === 'name') {
        for (i = 0; i < ents.length; i++) { el = ents[i]; break; }
      } else {
        for (i = 0; i < ents.length; i++) if (ents[i].it.t === 'element' || ents[i].it.t === 'group') { el = ents[i]; break; }
        if (!el) for (i = 0; i < ents.length; i++) { el = ents[i]; break; }
      }
      if (type === 'equation') {
        var eqA = equationAnswer(raw, nq);
        if (eqA) { out = mix(out, eqA); out.ms = Date.now() - t0; return out; }
      }
      if (el) {
        if (type === 'equation' && el.it.t === 'compound') {
          for (var e2 = 0; e2 < EQUATIONS.length; e2++) {
            if (nz(EQUATIONS[e2].eq).indexOf(nz(el.it.formula)) >= 0) {
              var eqB = { state: 'answer', source: 'book', type: 'equation', q: raw,
                headline: EQUATIONS[e2].what, sourceLabel: 'من الكتاب — ' + EQUATIONS[e2].page,
                items: [{ text: EQUATIONS[e2].eq, ltr: true, label: 'المعادلة', page: EQUATIONS[e2].page },
                        { text: EQUATIONS[e2].kind, label: 'نوع التفاعل', page: EQUATIONS[e2].page }],
                note: 'المعادلة من نص الكتاب نفسه.', links: [{ label: 'افتح درس التفاعلات (العلوم)', lesson: 'science:0:0' }] };
              out = mix(out, eqB); out.ms = Date.now() - t0; return out;
            }
          }
        }
        out = mix(out, dictAnswer(el, type, raw));
        out.ms = Date.now() - t0;
        return out;
      }
      /* الكيان مش في القاموس */
      out.state = 'none';
      out.source = 'dict';
      out.headline = 'ده مش في القاموس';
      out.body = 'القاموس فيه ' + ELEMENTS.length + ' عنصر بس (عناصر منهج الترم الأول) و' + COMPOUNDS.length +
        ' مركب و' + EQUATIONS.length + ' معادلة من الكتاب. اللي سألت عنه مش منهم.';
      out.nearest = [];
      var fc = (res.corrections || []).filter(function (c) { return c.length >= 3; });
      if (fc.length) {
        out.chips = fc.slice(0, 3).map(function (c) { return { label: 'تقصد: ' + c, q: c }; });
      }
      out.ms = Date.now() - t0;
      return out;
    }

    /* ٢) سؤال عن مكان درس */
    if (type === 'where') {
      var les = res.hits.filter(function (h) { return h.doc.kind === 'lesson'; });
      if (les.length) {
        out.state = 'answer';
        out.source = 'book';
        out.headline = 'الدرس ده في ' + subjectName(les[0].doc.subj);
        out.sourceLabel = 'من فهرس الدروس';
        out.items = les.slice(0, 3).map(function (h) {
          return { text: h.doc.title + ' — ' + h.doc.where, lesson: h.doc.key, page: h.doc.page };
        });
        out.note = 'اضغط اسم الدرس يفتح.';
        out.ms = Date.now() - t0;
        return out;
      }
    }

    /* ٣) أسئلة المحتوى: استخراج من نص الكتاب */
    var st = answerState(nq, qt, type, res.hits, raw);
    if (st && st.strong) {
      out.state = 'answer';
      out.source = 'book';
      out.type = type;
      out.headline = headlineFor(type, st.best, raw);
      out.items = st.cands.map(function (c) {
        return { text: c.text, page: c.page, lesson: c.doc.key, lessonTitle: c.doc.title,
                 subjectId: c.doc.subj, where: c.doc.where, via: c.via };
      });
      var pages = [];
      for (var p = 0; p < out.items.length; p++) if (out.items[p].page && pages.indexOf(out.items[p].page) < 0) pages.push(out.items[p].page);
      out.sourceLabel = 'من نص الكتاب — ' + subjectName(st.best.doc.subj) + (pages.length ? ' · ' + pages.join(' / ') : '');
      out.note = st.cands.length > 1 ? 'فيه أكتر من موضع بيجاوب — كلهم معروضين بصفحاتهم، من غير اختيار من عندي.' : '';
      out.conf = st.conf;
      out.ms = Date.now() - t0;
      return out;
    }

    /* ٤) مفيش جواب مباشر */
    var entAny = ents.length ? ents[0].it : null;
    var inBook = false;
    for (var hb = 0; hb < res.hits.length; hb++) {
      if (res.hits[hb].doc.kind === 'lesson' && res.hits[hb].tier >= 3) { inBook = true; break; }
    }
    out.state = 'near';
    out.headline = 'ده مش في الكتاب';
    if (entAny && entAny.t !== 'equation') {
      out.body = 'الكيان اللي في السؤال موجود في القاموس (' + (entAny.ar || entAny.formula) + ')، بس الإجابة اللي سألت عنها مش موجودة في نص الكتاب.';
    } else if (inBook) {
      out.body = 'مفيش نص في الكتاب بيجاوب على السؤال ده مباشرة. أقرب حاجة موجودة (ودي مش إجابة):';
    } else {
      out.body = 'مفيش في الكتاب ولا في القاموس حاجة بتجاوب على السؤال ده. أقرب حاجة موجودة (ودي مش إجابة):';
    }
    out.nearest = nearestOf(res.hits, 3);
    if (st && st.cands.length) {
      out.nearText = st.cands.slice(0, 2).map(function (c) {
        return { text: c.text, page: c.page, lesson: c.doc.key, lessonTitle: c.doc.title, where: c.doc.where };
      });
    }
    /* اقتراحات توضيح */
    if (question && res.hits.length >= 2) {
      out.chips = res.hits.slice(0, 3).map(function (h) {
        return { label: h.doc.title, q: h.doc.title };
      });
    }
    out.ms = Date.now() - t0;
    return out;
  }

  function headlineFor(type, best, raw) {
    switch (type) {
      case 'definition': return 'التعريف من الكتاب';
      case 'reason': return 'السبب من الكتاب';
      case 'when': return 'الوقت من الكتاب';
      case 'count': return 'العدد من الكتاب';
      case 'list': return 'القايمة من الكتاب';
      case 'compare': return 'الفرق من الكتاب';
      case 'who': return 'من الكتاب';
      case 'where': return 'مكانها في الكتاب';
      default: return 'أقرب نص في الكتاب';
    }
  }
  function mix(out, ans) {
    for (var k in ans) if (Object.prototype.hasOwnProperty.call(ans, k)) out[k] = ans[k];
    return out;
  }

  /* ==================================================================
     ٦) الواجهة: بطاقة جواب + نتائج مجمّعة + كل نتيجة بتودّي مكانها
     ================================================================== */
  var CSS = [
    '.azss-wrap{display:flex;flex-direction:column;gap:12px}',
    '.azss-hint{font-size:12.5px;color:var(--muted,#6c7c74);line-height:1.8;margin:0}',
    '.azss-ans{border:1px solid var(--line,#e6e1d3);border-radius:18px;padding:16px 18px;background:var(--paper,#fff);box-shadow:var(--shadow-sm,0 2px 10px rgba(12,58,45,.06))}',
    '.azss-ans--book{border-inline-start:5px solid var(--emerald,#0c3a2d)}',
    '.azss-ans--dict{border-inline-start:5px solid var(--gold,#c8a53c)}',
    '.azss-ans--near{border-inline-start:5px solid var(--danger,#b4452f)}',
    '.azss-ans-top{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:8px}',
    '.azss-badge{font-size:11px;padding:3px 9px;border-radius:999px;background:#f1f1ee;color:#6c7c74}',
    '.azss-badge--src{background:#e8f4ee;color:#1f6b4d}',
    '.azss-badge--dict{background:#fdf3dd;color:#8a6d12}',
    '.azss-badge--near{background:#fdf0e4;color:#9a5a13}',
    '.azss-badge--tier{background:#eef2ff;color:#3b4a8a}',
    '.azss-ans-h{font-size:17px;font-weight:800;color:var(--emerald,#0c3a2d);margin:0 0 8px;line-height:1.7}',
    '.azss-ans-b{font-size:14px;line-height:1.95;margin:0 0 8px}',
    '.azss-items{list-style:none;margin:8px 0 0;padding:0;display:flex;flex-direction:column;gap:10px}',
    '.azss-item{border-top:1px dashed var(--line,#e6e1d3);padding-top:10px}',
    '.azss-item:first-child{border-top:0;padding-top:0}',
    '.azss-item-t{font-size:14.5px;line-height:2}',
    '.azss-item-p{font-size:11.5px;color:var(--muted,#6c7c74);margin-top:5px}',
    '.azss-kv{display:inline-flex;gap:6px;align-items:baseline;background:#faf9f4;border:1px solid var(--line,#e6e1d3);border-radius:10px;padding:5px 10px;margin:4px 6px 0 0}',
    '.azss-kv b{font-size:14px}',
    '.azss-kv span{font-size:11px;color:var(--muted,#6c7c74)}',
    '.azss-note{font-size:11.5px;color:var(--muted,#6c7c74);line-height:1.8;margin-top:10px}',
    '.azss-acts{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}',
    '.azss-btn{font-family:inherit;font-size:12.5px;padding:8px 14px;border-radius:10px;border:1px solid var(--emerald,#0c3a2d);background:var(--emerald,#0c3a2d);color:#fff;cursor:pointer}',
    '.azss-btn--ghost{background:transparent;color:var(--emerald,#0c3a2d)}',
    '.azss-group{margin-top:18px}',
    '.azss-group-h{display:flex;align-items:center;gap:8px;font-size:13px;font-weight:800;color:var(--emerald,#0c3a2d);margin:0 0 8px}',
    '.azss-group-h:before{content:"";width:5px;height:15px;border-radius:3px;background:var(--gold,#c8a53c);display:inline-block}',
    '.azss-count{font-size:11px;font-weight:400;color:var(--muted,#6c7c74)}',
    '.azss-list{display:flex;flex-direction:column;gap:10px}',
    '.azss-card{border:1px solid var(--line,#e6e1d3);border-radius:16px;padding:14px 16px;background:var(--paper,#fff);box-shadow:var(--shadow-sm,0 2px 10px rgba(12,58,45,.06))}',
    '.azss-go{cursor:pointer;text-align:start;font-family:inherit;width:100%;display:block;color:inherit}',
    '.azss-go:hover{border-color:var(--gold,#c8a53c)}',
    '.azss-go:focus-visible{outline:2px solid var(--gold,#c8a53c);outline-offset:2px}',
    '.azss-go-hint{font-size:11px;color:var(--muted,#6c7c74);margin-top:8px}',
    '.azss-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:6px}',
    '.azss-title{font-size:14.5px;font-weight:700;margin:0 0 6px;line-height:1.7}',
    '.azss-snip{font-size:13.5px;line-height:2}',
    '.azss-where{font-size:11.5px;color:var(--muted,#6c7c74);margin-top:8px}',
    '.azss-ltr{direction:ltr;unicode-bidi:isolate;display:inline-block;font-family:"Segoe UI",Tahoma,system-ui,sans-serif}',
    '.azss-mark{background:#fff2b8;color:inherit;border-radius:4px;padding:0 2px}',
    '.azss-chips{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}',
    '.azss-chip{font-family:inherit;font-size:12px;padding:6px 12px;border-radius:999px;border:1px solid var(--line,#e6e1d3);background:#fcfbf7;color:var(--ink,#12211b);cursor:pointer}',
    '.azss-flash{box-shadow:0 0 0 3px rgba(200,165,60,.55)!important;border-radius:10px;transition:box-shadow .2s}',
    '@keyframes azss-in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}',
    '.azss-anim{animation:azss-in .26s ease both;animation-delay:calc(var(--azss-i,0) * 18ms)}',
    '@media (prefers-reduced-motion: reduce){',
    '  .azss-anim{animation:none!important;transition:none!important}',
    '  .azss-card,.azss-ans,.azss-chip,.azss-btn,.azss-flash{transition:none!important;animation:none!important}',
    '}'
  ].join('\n');

  function injectCss() {
    if (!HAS_DOM) return;
    if (document.getElementById('azss-style')) return;
    var st = document.createElement('style');
    st.id = 'azss-style';
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function ltr(s) { return '<bdi dir="ltr" class="azss-ltr">' + esc(s) + '</bdi>'; }
  var LATIN_RE = /^[A-Za-z0-9]/;
  function maybeLtr(word) { return LATIN_RE.test(word) ? ltr(word) : esc(word); }

  function reduceMotion() {
    if (!HAS_DOM || !root.matchMedia) return false;
    try { return !!root.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; }
  }

  /* تظليل: بيقارن الشكل المطبَّع، فبيمسك «المنادى» لما تكتب «المنادي» */
  function highlight(text, qt) {
    var parts = String(text == null ? '' : text).split(/(\s+)/);
    var out = '';
    for (var i = 0; i < parts.length; i++) {
      var w = parts[i];
      if (!w) continue;
      if (/^\s+$/.test(w)) { out += w; continue; }
      var nw = nz(w).replace(/[^0-9a-z\u0600-\u06FF]/g, '');
      var hit = false;
      for (var j = 0; j < qt.length && !hit; j++) {
        var t = qt[j];
        if (!t) continue;
        if (nw === t || nw === deAl(t) || (nw.length >= 3 && nw.indexOf(t) === 0)) { hit = true; break; }
        if (allowedEdits(t) > 0 && Math.abs(nw.length - t.length) <= allowedEdits(t) && dist(t, nw, allowedEdits(t)) >= 0) hit = true;
      }
      out += hit ? '<mark class="azss-mark">' + maybeLtr(w) + '</mark>' : maybeLtr(w);
    }
    return out;
  }

  function kindLabel(doc) {
    if (doc.kind === 'lesson') return 'درس';
    if (doc.kind === 'question') return 'سؤال';
    if (doc.kind === 'equation') return 'معادلة';
    return 'قاموس';
  }
  function typeLabel(t) {
    return ({ symbol: 'رمز', atomic: 'عدد ذري', valency: 'تكافؤ', formula: 'صيغة', equation: 'معادلة',
      definition: 'تعريف', reason: 'سبب', when: 'وقت', count: 'عدد', list: 'قايمة', compare: 'مقارنة',
      who: 'مين', where: 'مكان', name: 'اسم', fact: 'سؤال' })[t] || 'جواب';
  }

  /* ==================================================================
     ٧) التنقّل: هدف كل نتيجة من نفس الداتا، مش مبني من نصها
     ================================================================== */
  function pageRange(s) {
    var m = String(s == null ? '' : s).match(/[٠-٩0-9]+/g);
    if (!m || !m.length) return null;
    var a = +nz(m[0]).replace(/[^0-9]/g, '');
    var b = m[1] ? +nz(m[1]).replace(/[^0-9]/g, '') : a;
    if (isNaN(a)) return null;
    if (isNaN(b)) b = a;
    return { a: Math.min(a, b), b: Math.max(a, b) };
  }
  /* صفحة الكتاب → مفتاح الدرس اللي بيغطيها (من data-lessons نفسه) */
  function lessonForPage(subj, page) {
    var L = W.LESSONS || {};
    var want = pageRange(page);
    if (!want) return '';
    for (var k in L) {
      if (!Object.prototype.hasOwnProperty.call(L, k)) continue;
      if (String(k).split(':')[0] !== subj) continue;
      var r = pageRange(L[k] && L[k].pages);
      if (!r) continue;
      if (want.a >= r.a && want.a <= r.b) return k;
    }
    return '';
  }
  /* هدف التنقّل: {t:'lesson', k, a} أو {t:'quiz', q, i} */
  function goFor(doc, snip) {
    if (!doc) return null;
    if (doc.kind === 'lesson') return { t: 'lesson', k: doc.key, a: (snip && snip.text) || doc.title, pi: snip && snip.pi };
    if (doc.kind === 'question') {
      if (typeof doc.qidx !== 'number' || !doc.qsid) return null;
      return { t: 'quiz', q: doc.qsid, i: doc.qidx, a: doc.title };
    }
    if (doc.kind === 'dict' || doc.kind === 'equation') {
      var key = lessonForPage('science', doc.page) || 'science:0:0';
      var anchor = doc.kind === 'equation' ? String(doc.formula || '').split('→')[0] : doc.title;
      return { t: 'lesson', k: key, a: anchor || doc.title };
    }
    return null;
  }
  function goAttr(go) {
    if (!go) return '';
    var payload = go.t === 'quiz' ? { t: 'quiz', q: go.q, i: go.i } : { t: 'lesson', k: go.k, a: go.a };
    return ' data-azss-go="' + esc(JSON.stringify(payload)) + '"';
  }
  function parseGo(el) {
    var raw = el.getAttribute('data-azss-go');
    if (!raw) return null;
    try { return JSON.parse(raw); } catch (e) { return null; }
  }

  function navigate(go) {
    if (!go) return;
    var A = W.APP || {};
    if (go.t === 'quiz') {
      if (!A.state || !A.render) return;
      A.state.quiz = { id: go.q, idx: go.i, answers: [], done: false,
                       startedAt: Date.now(), qStart: Date.now(), times: [] };
      A.state.route = 'quiz:' + go.q;
      A.render();
      return;
    }
    /* الدرس بيفتح بمستمع التطبيق نفسه (data-lesson)، وإحنا بنستنى الرسم وننزل على السطر */
    scrollSoon(go.a);
  }

  function scrollSoon(anchor) {
    if (!HAS_DOM || !anchor) return;
    var tries = 0;
    (function attempt() {
      var body = document.getElementById('focus-body');
      var overlay = document.getElementById('focus-overlay');
      if (body && overlay && !overlay.hidden) {
        if (flashAnchor(body, anchor)) return;
      }
      if (tries++ < 24) setTimeout(attempt, 60);
    })();
  }
  function flashAnchor(body, anchor) {
    var target = nz(anchor);
    if (!target) return false;
    var nodes = body.querySelectorAll('p, li, h2, h3, div.card');
    var best = null, bestLen = 1e9, cut, i;
    var cuts = [40, 22, 12, 6];
    for (var pass = 0; pass < cuts.length && !best; pass++) {
      cut = target.slice(0, cuts[pass]);
      if (cut.length < 4) continue;
      for (i = 0; i < nodes.length; i++) {
        var nt = nz(nodes[i].textContent || '');
        if (nt.indexOf(cut) >= 0 && nt.length < bestLen) { best = nodes[i]; bestLen = nt.length; }
      }
    }
    if (!best) return false;
    /* النزول فوري ومضمون: smooth بيتأجل في بعض المتصفحات ويسيب الشاشة فوق */
    try { best.scrollIntoView({ block: 'center', behavior: 'auto' }); }
    catch (e) { try { best.scrollIntoView(); } catch (e2) {} }
    best.classList.add('azss-flash');
    setTimeout(function () { best.classList.remove('azss-flash'); }, 2200);
    return true;
  }

  /* ==================================================================
     ٨) كلمات قريبة موجودة فعلًا (لما مفيش ولا نتيجة)
     ================================================================== */
  function suggestWords(q, n) {
    var idx = build();
    var qt = tokensOf(nz(q)), out = [], seen = Object.create(null), i, j;
    for (i = 0; i < qt.length; i++) {
      var t = qt[i];
      if (t.length < 3) continue;
      var maxE = allowedEdits(t);
      if (maxE < 1) maxE = 1;
      for (var dl = -maxE; dl <= maxE; dl++) {
        var pool = idx.lbucket[t.charAt(0) + '|' + (t.length + dl)] || [];
        for (j = 0; j < pool.length && j < 250; j++) {
          var c = pool[j];
          if (seen[c] || c === t || c.length < 3) continue;
          var d = dist(t, c, maxE + 1);
          if (d > 0 && d <= maxE + 1) { seen[c] = 1; out.push({ w: c, d: d }); }
        }
      }
    }
    out.sort(function (a, b) { return a.d - b.d || b.w.length - a.w.length; });
    return out.slice(0, n || 3).map(function (x) { return x.w; });
  }

  /* ==================================================================
     ٩) رسم بطاقة الجواب والنتايج
     ================================================================== */
  function itemHtml(it) {
    var go = it.lesson ? { t: 'lesson', k: it.lesson, a: it.text } : null;
    var attrs = go ? ' data-lesson="' + esc(it.lesson) + '"' + goAttr(go) : '';
    var inner = '<div class="azss-item-t">' + esc(it.text) + '</div>' +
      (it.where || it.page ? '<div class="azss-item-p">' + esc(it.where || '') + (it.page ? ' · ' + esc(it.page) : '') + '</div>' : '') +
      (go ? '<div class="azss-go-hint">اضغط يفتح الدرس على السطر ده</div>' : '');
    return '<li class="azss-item' + (go ? ' azss-go' : '') + '"' + attrs + '>' + inner + '</li>';
  }
  function nearestHtml(list) {
    if (!list || !list.length) return '';
    var h = '<ul class="azss-items">';
    for (var i = 0; i < list.length; i++) {
      var go = list[i].lesson ? { t: 'lesson', k: list[i].lesson, a: list[i].text || list[i].title } : null;
      h += '<li class="azss-item' + (go ? ' azss-go' : '') + '"' + (go ? ' data-lesson="' + esc(list[i].lesson) + '"' + goAttr(go) : '') + '>' +
        '<div class="azss-item-t">' + esc(list[i].title) + '</div>' +
        (list[i].text ? '<div class="azss-item-p">' + esc(list[i].text) + '</div>' : '') +
        '<div class="azss-item-p">' + esc(list[i].where || '') + '</div></li>';
    }
    return h + '</ul>';
  }
  function chipsHtml(chips) {
    var h = '<div class="azss-chips">';
    for (var i = 0; i < chips.length; i++) {
      h += '<button class="azss-chip" data-azss-q="' + esc(chips[i].q) + '">' + esc(chips[i].label) + '</button>';
    }
    return h + '</div>';
  }

  function answerHtml(a) {
    if (!a || a.state === 'empty' || a.state === 'search') return '';
    if (a.state === 'none') {
      return '<div class="azss-ans azss-ans--near">' +
        '<div class="azss-ans-top"><span class="azss-badge azss-badge--near">' + esc(a.source === 'dict' ? 'قاموس' : 'كتاب') + '</span>' +
        '<span class="azss-badge">مفيش إجابة</span></div>' +
        '<div class="azss-ans-h">' + esc(a.headline || 'ده مش في الكتاب') + '</div>' +
        (a.body ? '<p class="azss-ans-b">' + esc(a.body) + '</p>' : '') +
        nearestHtml(a.nearest) + (a.chips && a.chips.length ? chipsHtml(a.chips) : '') + '</div>';
    }
    if (a.state === 'near') {
      var h = '<div class="azss-ans azss-ans--near">' +
        '<div class="azss-ans-top"><span class="azss-badge azss-badge--near">مش في الكتاب</span>' +
        '<span class="azss-badge">' + esc(typeLabel(a.type)) + '</span></div>' +
        '<div class="azss-ans-h">' + esc(a.headline || 'ده مش في الكتاب') + '</div>' +
        (a.body ? '<p class="azss-ans-b">' + esc(a.body) + '</p>' : '');
      if (a.nearText && a.nearText.length) {
        h += '<ul class="azss-items">';
        for (var i = 0; i < a.nearText.length; i++) {
          var n = a.nearText[i];
          var g = n.lesson ? { t: 'lesson', k: n.lesson, a: n.text } : null;
          h += '<li class="azss-item' + (g ? ' azss-go' : '') + '"' + (g ? ' data-lesson="' + esc(n.lesson) + '"' + goAttr(g) : '') + '>' +
            '<div class="azss-item-t">' + esc(n.text) + '</div>' +
            '<div class="azss-item-p">' + esc(n.lessonTitle || '') + (n.page ? ' · ' + esc(n.page) : '') + '</div></li>';
        }
        h += '</ul>';
      }
      h += nearestHtml(a.nearest);
      if (a.chips && a.chips.length) {
        h += '<div class="azss-note">تقصد حاجة من دول؟ اضغط عليها.</div>' + chipsHtml(a.chips);
      }
      return h + '</div>';
    }
    /* إجابة */
    var cls = a.source === 'dict' ? 'azss-ans--dict' : 'azss-ans--book';
    var badge = a.source === 'dict'
      ? '<span class="azss-badge azss-badge--dict">قاموس — برّه نص الكتاب</span>'
      : '<span class="azss-badge azss-badge--src">من نص الكتاب</span>';
    var out = '<div class="azss-ans ' + cls + '">' +
      '<div class="azss-ans-top">' + badge +
      '<span class="azss-badge">' + esc(typeLabel(a.type)) + '</span>' +
      (a.source === 'book' && a.sourceLabel ? '<span class="azss-badge">' + esc(a.sourceLabel) + '</span>' : '') + '</div>' +
      '<div class="azss-ans-h">' + esc(a.headline || 'الجواب') + '</div>';
    var kv = [], texts = [];
    for (var k = 0; k < (a.items || []).length; k++) {
      var it = a.items[k];
      if (it.label) kv.push('<span class="azss-kv"><span>' + esc(it.label) + '</span><b>' + (it.ltr ? ltr(it.text) : esc(it.text)) + '</b></span>');
      else texts.push(it);
    }
    if (kv.length) out += '<div>' + kv.join('') + '</div>';
    if (texts.length) out += '<ul class="azss-items">' + texts.map(itemHtml).join('') + '</ul>';
    if (a.note) out += '<div class="azss-note">' + esc(a.note) + '</div>';
    var acts = [], seenLessons = {};
    if (a.links) for (var l = 0; l < a.links.length; l++) {
      acts.push('<button class="azss-btn" data-lesson="' + esc(a.links[l].lesson) + '"' +
        goAttr({ t: 'lesson', k: a.links[l].lesson, a: a.links[l].anchor || '' }) + '>' + esc(a.links[l].label) + '</button>');
    }
    for (var m = 0; m < texts.length; m++) {
      if (texts[m].lesson && !seenLessons[texts[m].lesson]) {
        seenLessons[texts[m].lesson] = 1;
        acts.push('<button class="azss-btn azss-btn--ghost" data-lesson="' + esc(texts[m].lesson) + '"' +
          goAttr({ t: 'lesson', k: texts[m].lesson, a: texts[m].text }) + '>افتح الدرس على السطر</button>');
      }
    }
    if (acts.length) out += '<div class="azss-acts">' + acts.join('') + '</div>';
    return out + '</div>';
  }

  var GROUPS = [
    { id: 'dict', title: 'من القاموس', kinds: { dict: 1, equation: 1 } },
    { id: 'book', title: 'من الكتاب', kinds: { lesson: 1 } },
    { id: 'bank', title: 'من بنك الأسئلة', kinds: { question: 1 } }
  ];

  function cardHtml(hit, tokens, idx) {
    var d = hit.doc, rm = reduceMotion();
    var go = goFor(d, hit.snippet);
    var attrs = goAttr(go) + (go && go.t === 'lesson' ? ' data-lesson="' + esc(go.k) + '"' : '');
    var tier = hit.tier === 4 ? '<span class="azss-badge azss-badge--src">تطابق تام</span>'
      : hit.tier === 3 ? '<span class="azss-badge azss-badge--tier">احتواء</span>'
      : hit.tier === 1 ? '<span class="azss-badge azss-badge--near">تقريبي</span>' : '';
    return '<div class="azss-card' + (go ? ' azss-go' : '') + (rm ? '' : ' azss-anim') + '"' +
      (rm ? '' : ' style="--azss-i:' + idx + '"') + attrs +
      (go ? ' role="button" tabindex="0"' : '') + '>' +
      '<div class="azss-row"><span class="azss-badge">' + esc(kindLabel(d)) + '</span>' + tier +
      (hit.snippet && hit.snippet.page ? '<span class="azss-badge">' + esc(hit.snippet.page) + '</span>' : '') + '</div>' +
      '<div class="azss-title">' + maybeLtr(d.title) + '</div>' +
      '<div class="azss-snip">' + highlight(hit.snippet ? hit.snippet.text : d.text, tokens) + '</div>' +
      '<div class="azss-where">📍 ' + esc(d.where || '') + '</div>' +
      (go ? '<div class="azss-go-hint">' + (go.t === 'quiz' ? 'اضغط يفتح السؤال ده في الاختبار' : 'اضغط يفتح الدرس على السطر ده') + '</div>' : '') +
      '</div>';
  }

  function resultsHtml(res) {
    if (!res || !res.hits || !res.hits.length) return '';
    var h = '<p class="azss-hint">' + arNum(res.total) + ' نتيجة من أصل ' + arNum(res.corpus) +
      ' عنصر في المحتوى.</p>';
    var i, g, list;
    for (var gi = 0; gi < GROUPS.length; gi++) {
      g = GROUPS[gi];
      list = [];
      for (i = 0; i < res.hits.length; i++) if (g.kinds[res.hits[i].doc.kind]) list.push(res.hits[i]);
      if (!list.length) continue;
      h += '<div class="azss-group"><div class="azss-group-h">' + esc(g.title) +
        ' <span class="azss-count">(' + arNum(list.length) + ')</span></div><div class="azss-list">';
      for (i = 0; i < list.length; i++) h += cardHtml(list[i], res.tokens, i);
      h += '</div></div>';
    }
    return h;
  }

  function fuzzyHtml(res) {
    if (!res || !res.fuzzy) return '';
    var corr = (res.corrections || []).filter(function (c) { return c.length >= 3; });
    var h = '<div class="azss-ans azss-ans--dict"><div class="azss-ans-top">' +
      '<span class="azss-badge azss-badge--dict">قرّبت</span></div>' +
      '<div class="azss-ans-b">مفيش تطابق تام لكلامك، فوسّعت البحث لغاية غلطة أو اتنين.';
    if (corr.length) h += ' يمكن تقصد: ' + corr.slice(0, 3).map(function (c) { return ltr(c); }).join('، ') + '.';
    h += '</div>';
    if (corr.length) h += chipsHtml(corr.slice(0, 3).map(function (c) { return { label: 'جرّب: ' + c, q: c }; }));
    return h + '</div>';
  }

  function suggestionsHtml(q, res) {
    if (!res || res.total > 0) return '';
    var words = suggestWords(q, 3);
    if (!words.length) return '';
    return '<div class="azss-ans"><div class="azss-ans-top"><span class="azss-badge">كلمات موجودة فعلًا</span></div>' +
      '<div class="azss-ans-b">أقرب ٣ كلمات موجودة في المحتوى:</div>' +
      chipsHtml(words.map(function (w) { return { label: w, q: w }; })) + '</div>';
  }

  function outHtml(q) {
    var a = ask(q);
    var h = answerHtml(a);
    h += fuzzyHtml(a.results);
    h += resultsHtml(a.results);
    h += suggestionsHtml(q, a.results);
    if (!h) h = '<div class="azss-ans"><div class="azss-ans-b">اكتب كلمة من الدرس أو اسم عنصر أو صيغة، وأنا أدوّر في كل المحتوى.</div></div>';
    return h;
  }

  var EXAMPLES = ['رمز الصوديوم', 'امتى بتتكون الصخور الرسوبية؟', 'Al₂O₃', 'يعني إيه التفكر؟', 'الفرق بين التفكر والتدبر'];

  function show() {
    if (!HAS_DOM) return;
    injectCss();
    var A = W.APP || {};
    var q = (A.state && A.state.searchQuery) || '';
    var h = '<div class="azss-wrap">' +
      '<div class="azss-ans"><div class="azss-ans-b" style="margin:0">' +
      'دوّر بأي صيغة: كلمة من الدرس، اسم عنصر، رمز، صيغة، أو سؤال كامل. البحث كله أوفلاين — مفيش أي طلب شبكة.' +
      '</div><div class="azss-chips">' +
      EXAMPLES.map(function (e) { return '<button class="azss-chip" data-azss-q="' + esc(e) + '">' + maybeLtr(e) + '</button>'; }).join('') +
      '</div></div>' +
      '<div id="azss-out">' + (q ? outHtml(q) : '') + '</div></div>';
    var title = document.getElementById('page-title');
    if (title) title.textContent = 'البحث';
    var view = document.getElementById('view');
    if (view) { view.innerHTML = h; bindLocal(); if (A.bind) A.bind(); }
    var box = document.getElementById('azss-box') || document.getElementById('search-box');
    if (box && q) { try { box.value = q; } catch (e) {} }
  }

  function bindLocal() {
    if (!HAS_DOM) return;
    var nodes = document.querySelectorAll('[data-azss-q]');
    var i;
    for (i = 0; i < nodes.length; i++) {
      if (nodes[i].getAttribute('data-azss-b') === '1') continue;
      nodes[i].setAttribute('data-azss-b', '1');
      nodes[i].addEventListener('click', function () { open(this.getAttribute('data-azss-q')); });
    }
    var gos = document.querySelectorAll('[data-azss-go]');
    for (i = 0; i < gos.length; i++) {
      if (gos[i].getAttribute('data-azss-b') === '1') continue;
      gos[i].setAttribute('data-azss-b', '1');
      gos[i].addEventListener('click', function (ev) {
        var go = parseGo(this);
        if (go && go.t === 'quiz') { ev.preventDefault(); ev.stopPropagation(); }
        navigate(go);
      });
      gos[i].addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' || ev.key === ' ' || ev.key === 'Spacebar') {
          ev.preventDefault();
          this.click();
        }
      });
    }
  }

  function open(q) {
    var A = W.APP || {};
    if (!A.state) return show();
    A.state.searchQuery = q;
    A.state.route = 'search';
    if (A.render) A.render(); else show();
  }

  /* الكتابة الحية: بنسمع على مربع البحث الموجود نفسه (من غير ما نغيّر أي ملف)،
     ولو مفيش مربع بنعمل واحد ببادئتنا. */
  function live(q) {
    var A = W.APP;
    if (!A || !A.state) return;
    A.state.searchQuery = q;
    if (A.state.route !== 'search') { A.state.route = 'search'; if (A.render) A.render(); return; }
    var box = document.getElementById('azss-out');
    if (!box) { if (A.render) A.render(); return; }
    box.innerHTML = q ? outHtml(q) : '';
    bindLocal();
    if (A.bind) A.bind();
  }
  function hook() {
    if (!HAS_DOM) return;
    injectCss();
    var input = document.getElementById('search-box');
    if (!input) {
      var bar = document.querySelector('.topbar-actions');
      if (bar) {
        var wrap = document.createElement('div');
        wrap.className = 'azss-wrap';
        wrap.style.cssText = 'display:flex;align-items:center;gap:6px;flex-direction:row';
        wrap.innerHTML = '<input id="azss-box" type="search" placeholder="ابحث أو اسأل…" aria-label="بحث" class="azss-chip" style="width:190px;padding:7px 12px">';
        bar.insertBefore(wrap, bar.firstChild);
        input = wrap.querySelector('#azss-box');
      }
    }
    if (!input || input.getAttribute('data-azss') === '1') return;
    input.setAttribute('data-azss', '1');
    var timer = null;
    input.addEventListener('input', function () {
      var q = input.value || '';
      if (timer) clearTimeout(timer);
      timer = setTimeout(function () { live(q); }, 90);
    });
    input.addEventListener('focus', function () { build(); });
  }

  function warm() {
    if (!HAS_DOM) return;
    var run = function () { try { build(); } catch (e) {} };
    if (root.requestIdleCallback) root.requestIdleCallback(run, { timeout: 1500 });
    else setTimeout(run, 400);
  }

  function stats() {
    var idx = build();
    var q = 0, d = 0;
    for (var i = 0; i < idx.docs.length; i++) {
      if (idx.docs[i].kind === 'question') q++;
      if (idx.docs[i].kind === 'dict' || idx.docs[i].kind === 'equation') d++;
    }
    return { version: VERSION, docs: idx.docs.length, lessons: idx.lessons, questions: q,
             dictionary: d, vocab: idx.vocab.length, builtAt: idx.builtAt };
  }

  /* ==================================================================
     ١٠) التصدير والتركيب
     ================================================================== */
  var API = {
    version: VERSION,
    normalize: nz,
    tokens: tokensOf,
    contentTokens: contentTokens,
    deAl: deAl,
    search: search,
    ask: ask,
    build: build,
    stats: stats,
    goFor: goFor,
    lessonForPage: lessonForPage,
    suggestWords: suggestWords,
    dictionary: { elements: ELEMENTS, groups: GROUPS, compounds: COMPOUNDS, equations: EQUATIONS },
    _debug: {
      classify: classify, stripFillers: stripFillers, findEntities: findEntities,
      keyTokens: keyTokens, bookCandidates: bookCandidates, answerState: answerState,
      dfOf: dfOf, tokenHit: tokenHit, nz: nz, splitSentences: splitSentences
    }
  };
  var UI = { show: show, open: open, hook: hook, render: outHtml, navigate: navigate };

  W.AZHAR_SMART_SEARCH = API;
  W.AZHAR_SMART_SEARCH_UI = UI;
  /* مسار «search» في app.js بيقرأ window.AZHAR_SEARCH_UI وقت الرسم،
     فبنحطّ واجهتنا مكانها في الذاكرة — من غير ما نلمس search.js نفسه. */
  if (W.AZHAR_SEARCH_UI && !W.AZHAR_SEARCH_LEGACY) W.AZHAR_SEARCH_LEGACY = W.AZHAR_SEARCH_UI;
  W.AZHAR_SEARCH_UI = UI;

  if (HAS_DOM) {
    var boot = function () {
      W.AZHAR_SEARCH_UI = UI;
      injectCss();
      hook();
      setTimeout(hook, 0);
      setTimeout(hook, 300);
      warm();
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
    else boot();
  }
})(typeof window !== 'undefined' ? window : this);
