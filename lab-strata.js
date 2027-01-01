/* =====================================================================
   معمل العلوم التفاعلي — درس «السجل الحفري»
   ملف مستقل: لا يعتمد على أي مكتبة خارجية، ولا يلمس ملفات المحرك.
   الاستخدام عند الدمج:
     <script src="lab-strata.js"></script>
     <div data-science-lab="lab-strata"></div>
   أو: AzharScience.labs['lab-strata'].mount(el)
   المصدر: كتاب العلوم — الثالث الإعدادي — الترم الأول — درس السجل الحفري
     ص٨٦ : تعريف الحفرية، أوساط الحفظ (رواسب، جليد دائم، قار طبيعي، كهرمان)، حفريات الجسم
     ص٨٧ : حفريات الأثر، الطابع، القالب، التحجر
     ص٨٨ : نشاط الصلصال والجبس
     ص٨٩ : السجل الحفري، الطبقات العميقة أقدم، اللافقاريات قبل الفقاريات
     ص٩٠ : الانقراض الجماعي (٦٦ مليون سنة، أكثر من ٧٥٪)، وادي الحيتان، الغابة المتحجرة، الماموث
     ص٩١ : تنوع أشكال الحياة، الانعزال الجغرافي
     ص٩٢ : التراكيب المتماثلة والمتناظرة
     ص٩٣ : الأركيوبتركس وفوايد المقارنة التشريحية
   ===================================================================== */
(function () {
  'use strict';
  var NS = (window.AzharScience = window.AzharScience || { labs: {}, widgets: {} });
  if (!NS.labs) NS.labs = {};

  var STORE = 'azs-lab-strata:v1';
  var FIGDIR = 'assets/figures/science/';

  function h(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }
  function ar(n) {
    var d = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
    return String(n).replace(/\d/g, function (x) { return d[+x]; });
  }
  function page(txt) { return h('span', 'pg', 'ص ' + txt); }

  var CSS = [
    '.azs-st{font-family:"Segoe UI",Tahoma,"Noto Naskh Arabic",serif;direction:rtl;color:#12211b;}',
    '.azs-st *{box-sizing:border-box;}',
    '.azs-st .card{background:#fff;border:1px solid #e6e1d3;border-radius:20px;padding:16px;margin-bottom:14px;}',
    '.azs-st h3{margin:0 0 6px;font-size:17px;color:#0c3a2d;display:flex;align-items:center;gap:8px;flex-wrap:wrap;}',
    '.azs-st .sub{font-size:12.5px;color:#6c7c74;line-height:1.85;margin:0 0 10px;}',
    '.azs-st .pg{font-size:11px;color:#0c3a2d;border:1px solid #cfe0d6;background:#f2f7f4;border-radius:999px;padding:1px 7px;white-space:nowrap;font-weight:700;}',
    '.azs-st .num{unicode-bidi:isolate;direction:ltr;}',
    '.azs-st .btn{font:inherit;font-size:13px;border-radius:12px;padding:9px 14px;cursor:pointer;border:1px solid #0c3a2d;',
    'background:#0c3a2d;color:#fff;line-height:1.4;}',
    '.azs-st .btn.ghost{background:#fff;color:#0c3a2d;}',
    '.azs-st .btn[disabled]{background:#cfd8d3;border-color:#cfd8d3;cursor:not-allowed;}',
    '.azs-st .note{font-size:12px;line-height:1.9;color:#5a4a1e;background:#fdf6e3;border:1px solid #e6d29a;',
    'border-radius:12px;padding:9px 11px;margin-top:10px;}',
    '.azs-st .note.ok{color:#0c3a2d;background:#eef7f1;border-color:#b8ddc7;}',
    /* ---------- الطبقات ---------- */
    '.azs-st .outcrop{display:flex;gap:8px;margin-top:12px;align-items:stretch;}',
    '.azs-st .depth{width:26px;border-radius:8px;background:linear-gradient(180deg,#f7f4ec,#e6e1d3);',
    'border:1px solid #e6e1d3;display:flex;flex-direction:column;justify-content:space-between;',
    'align-items:center;font-size:9px;color:#8a8574;padding:4px 0;}',
    '.azs-st .stack{flex:1;display:flex;flex-direction:column;border:1px solid #ddd6c4;border-radius:12px;overflow:hidden;}',
    '.azs-st .layer{position:relative;padding:12px 12px;font-size:13px;font-weight:700;color:#2b2a24;cursor:pointer;',
    'border:0;border-bottom:1px dashed rgba(0,0,0,.14);text-align:right;font-family:inherit;display:flex;',
    'align-items:center;justify-content:space-between;gap:8px;min-height:52px;}',
    '.azs-st .layer:last-child{border-bottom:0;}',
    '.azs-st .layer .nm{display:flex;align-items:center;gap:7px;}',
    '.azs-st .layer .lt{background:#fff;border:1px solid rgba(0,0,0,.16);border-radius:999px;',
    'width:22px;height:22px;display:inline-flex;align-items:center;justify-content:center;font-size:12px;}',
    '.azs-st .layer .rk{font-size:11px;color:#0c3a2d;background:#fff;border:1px solid #b8ddc7;border-radius:999px;padding:1px 7px;}',
    '.azs-st .layer.done{outline:3px solid #0c3a2d;outline-offset:-3px;}',
    '.azs-st .layer.bad{outline:3px solid #b4452f;outline-offset:-3px;animation:azsStShake .3s;}',
    '@keyframes azsStShake{0%,100%{transform:translateX(0)}25%{transform:translateX(-4px)}75%{transform:translateX(4px)}}',
    '.azs-st .row{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;}',
    '.azs-st .cols{display:flex;gap:10px;margin-top:12px;}',
    '.azs-st .cols>div{flex:1;min-width:0;}',
    '.azs-st .colh{font-size:11.5px;font-weight:700;color:#0c3a2d;margin-bottom:6px;text-align:center;}',
    '.azs-st .foss{font-size:10.5px;background:#f7f4ec;border:1px solid #e6e1d3;border-radius:999px;padding:1px 7px;',
    'color:#5a4a1e;white-space:nowrap;}',
    '.azs-st .layer .nm2{display:flex;flex-direction:column;gap:3px;align-items:flex-start;}',
    /* ---------- التصنيف ---------- */
    '.azs-st .item{background:#f7f4ec;border:1px solid #e6e1d3;border-radius:14px;padding:12px 13px;font-size:13.5px;',
    'line-height:1.8;color:#26352d;margin-top:8px;}',
    '.azs-st .bins{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px;}',
    '.azs-st .bin{font:inherit;font-size:12px;border:1px solid #e6e1d3;background:#fbf9f3;color:#0c3a2d;',
    'border-radius:999px;padding:7px 11px;cursor:pointer;line-height:1.4;}',
    '.azs-st .bin.ok{background:#0c3a2d;border-color:#0c3a2d;color:#fff;}',
    '.azs-st .bin.bad{background:#fbe9e5;border-color:#b4452f;color:#b4452f;}',
    '.azs-st .bar{display:flex;gap:1px;flex-wrap:wrap;margin-top:10px;max-width:100%;}',
    '.azs-st .cell{width:9px;height:9px;border-radius:2px;background:#e4efe8;border:1px solid #cfe0d6;}',
    '.azs-st .cell.gone{background:#f0ddd8;border-color:#e2c3ba;}',
    '.azs-st .clicks{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px;}',
    '.azs-st .chip{font:inherit;font-size:11.5px;border:1px solid #e6e1d3;background:#fbf9f3;color:#0c3a2d;',
    'border-radius:999px;padding:5px 10px;cursor:pointer;line-height:1.4;}',
    '.azs-st .chip.on{background:#0c3a2d;border-color:#0c3a2d;color:#fff;}',
    '.azs-st .pane{border:1px solid #e6e1d3;border-radius:14px;background:#fcfbf7;padding:11px 12px;margin-top:10px;',
    'font-size:12.5px;line-height:1.9;color:#26352d;}',
    '.azs-st .kvrow{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;}',
    '.azs-st .kv{flex:1 1 30%;background:#f7f4ec;border:1px solid #e6e1d3;border-radius:12px;padding:8px 10px;text-align:center;}',
    '.azs-st .kv b{display:block;font-size:15px;color:#0c3a2d;unicode-bidi:isolate;}',
    '.azs-st .kv span{font-size:10.5px;color:#6c7c74;}',
    '.azs-st .egy{display:flex;gap:10px;align-items:flex-start;margin-top:10px;border:1px solid #e6e1d3;',
    'border-radius:14px;padding:9px;background:#fcfbf7;}',
    '.azs-st .egy img{width:96px;height:74px;object-fit:cover;border-radius:10px;background:#f2efe6;flex:0 0 auto;}',
    '.azs-st .egy p{margin:0;font-size:12px;line-height:1.85;color:#26352d;}',
    '.azs-st .egy b{color:#0c3a2d;}',
    /* ---------- الأشكال ---------- */
    '.azs-st .figs{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-top:10px;}',
    '.azs-st figure{margin:0;border:1px solid #e6e1d3;border-radius:12px;overflow:hidden;background:#fcfbf7;}',
    '.azs-st figure img{width:100%;height:104px;object-fit:contain;background:#f2efe6;display:block;}',
    '.azs-st figcaption{font-size:10.5px;line-height:1.6;color:#26352d;padding:6px 7px;}',
    '.azs-st figcaption .pg{font-size:9.5px;padding:0 5px;margin-inline-start:2px;}',
    /* ---------- التدريبات ---------- */
    '.azs-st .q{font-size:14px;font-weight:700;color:#0c3a2d;line-height:1.8;margin-bottom:8px;}',
    '.azs-st .opt{display:block;width:100%;text-align:right;font:inherit;font-size:13px;background:#fbf9f3;',
    'border:1px solid #e6e1d3;border-radius:12px;padding:10px 12px;margin-bottom:7px;cursor:pointer;color:#26352d;line-height:1.7;}',
    '.azs-st .opt.ok{background:#eef7f1;border-color:#0c3a2d;color:#0c3a2d;font-weight:700;}',
    '.azs-st .opt.bad{background:#fbe9e5;border-color:#b4452f;color:#b4452f;}',
    '.azs-st .opt[disabled]{cursor:default;}',
    '.azs-st .fb{font-size:12px;line-height:1.8;border-radius:12px;padding:0 11px;max-height:0;overflow:hidden;',
    'transition:all .2s ease;color:#26352d;}',
    '.azs-st .fb.show{max-height:220px;padding:9px 11px;margin-top:4px;}',
    '.azs-st .fb.ok{background:#eef7f1;border:1px solid #b8ddc7;color:#0c3a2d;}',
    '.azs-st .fb.bad{background:#fbe9e5;border:1px solid #e2c3ba;color:#8c3524;}',
    '.azs-st .exnav{display:flex;gap:10px;align-items:center;margin-top:10px;flex-wrap:wrap;}',
    '.azs-st .prog{font-size:12px;color:#6c7c74;}',
    '.azs-st .src{font-size:11px;color:#6c7c74;line-height:1.8;margin-top:6px;}'
  ].join('');

  function readStore() {
    try {
      var s = JSON.parse(localStorage.getItem(STORE) || '{}');
      return { ok: s.ok || 0, cls: s.cls || 0, ord: s.ord || 0, match: s.match || 0 };
    } catch (e) { return { ok: 0, cls: 0, ord: 0, match: 0 }; }
  }
  function writeStore(s) {
    try { localStorage.setItem(STORE, JSON.stringify(s)); } catch (e) { /* التخزين مقفول */ }
  }

  /* الطبقات: من السطح (فوق) للعمق (تحت) */
  var LAYERS = [
    { name: 'حجر جيري', col: '#efe6cf' },
    { name: 'طَفلة (صلصال متصلّب)', col: '#d5ddc7' },
    { name: 'حجر رملي', col: '#e8d0ab' },
    { name: 'كونجلوميرات (حصى ملتحم)', col: '#dfc6b3' },
    { name: 'بازلت', col: '#cdc7d2' }
  ];
  var LETTERS = ['أ', 'ب', 'ج', 'د', 'هـ'];

  /* مقطعان للمقارنة: الحفرية هي اللي بتربط، مش الترتيب */
  var SEC_A = [
    { f: 'ورقة نبات' },
    { f: 'أمونيت' },
    { f: 'ثلاثي الفصوص' }
  ];
  var SEC_B = [
    { f: 'ماموث في الجليد' },
    { f: 'ورقة نبات' },
    { f: 'أمونيت' },
    { f: 'ثلاثي الفصوص' }
  ];

  /* التصنيف: ٥ أنواع من الكتاب */
  var BINS = ['حفرية جسم', 'حفرية أثر', 'طابع', 'قالب', 'متحجرة'];
  var ITEMS = [
    { t: 'عظمة فكّ ديناصور لسه محفوظة جوّه الطبقة', a: 0, why: 'أجزاء من جسم الكائن نفسه: عظام وأسنان وأصداف (ص٨٦).' },
    { t: 'أثر قدم على رمل ناعم اتصلّب وبقى صخر', a: 1, why: 'أثر مش جسم: بيدل على حركة الكائن وسلوكه (ص٨٧).' },
    { t: 'جحر حيوان قديم اتملى بالرواسب وتصلّب', a: 1, why: 'من حفريات الأثر: آثار أقدام ومسارات وجحور وفضلات (ص٨٧).' },
    { t: 'فضلات حيوان قديم تحجرت', a: 1, why: 'فضلات متحجرة = حفرية أثر، وبتدل على نوع غذاء الكائن (ص٨٧).' },
    { t: 'انطباع ورقة نبات على سطح الصخر', a: 2, why: 'الطابع هو انطباع الشكل الخارجي للكائن في الصخر (ص٨٧).' },
    { t: 'تجويف صدفة اتملى بمحلول كالسيت وتصلّب', a: 3, why: 'القالب هو شكل التجويف الداخلي، وبيتكوّن بملء التجويف بمعادن (ص٨٧).' },
    { t: 'جذع شجرة اتحوّلت أنسجته لسيليكا', a: 4, why: 'التحجر: المعادن بتحل تدريجيًا محل المواد العضوية (ص٨٧).' },
    { t: 'حشرة كاملة محفوظة جوّه قطعة كهرمان', a: 0, why: 'الكائن كامل محفوظ = حفرية جسم، والكهرمان تصلّب راتنج (ص٨٦).' }
  ];

  var ENVS = [
    { k: 'الرواسب', d: 'الطين والرمل والحجر الجيري. أشهر وسط، وبيحفظ الكائن بعد ما يتدفن بسرعة.', p: '٨٦' },
    { k: 'الجليد الدائم', d: 'بيجمّد الكائن كامل قبل ما يتحلل، فبيفضل محفوظ زي ما هو.', p: '٨٦' },
    { k: 'القار الطبيعي', d: 'مادة لزجة بتحبس الكائن وتمنع الهوا عنه، فبيفضل محفوظ.', p: '٨٦' },
    { k: 'الكهرمان', d: 'تصلّب الراتنج اللي بتفرزه بعض الأشجار. الكائن بيدخل جوّاه قبل ما يتصلّب.', p: '٨٦' }
  ];

  /* الأشكال: كابشن من الصور نفسها، والصفحة من صفحات الدرس */
  var FIGS = [
    ['science-3-0-01.jpg', 'شكل (١) آثار أقدام', '٨٦', 1],
    ['science-3-0-02.jpg', 'شكل (٢) الحفريات في أوساط مختلفة', '٨٦', 2],
    ['science-3-0-19.jpg', 'شكل (٣) حفريات جسم الكائن', '٨٦', 3],
    ['science-3-0-20.jpg', 'شكل (٤) حفريات الأثر', '٨٧', 4],
    ['science-3-0-03.jpg', 'شكل (٥) حفرية طابع', '٨٧', 5],
    ['science-3-0-04.jpg', 'شكل (٦) حفرية قالب', '٨٧', 6],
    ['science-3-0-05.jpg', 'شكل (٧) حفرية متحجرة (جذوع الأشجار)', '٨٧', 7],
    ['science-3-0-06.jpg', 'شكل (٨) صنع نموذج لحفرية', '٨٨', 8],
    ['science-3-0-07.jpg', 'شكل (٩) حفرية محفوظة في الكهرمان', '٨٩', 9],
    ['science-3-0-08.jpg', 'شكل (١٠) المتحف الجيولوجي بالقاهرة', '٨٩', 10],
    ['science-3-0-21.jpg', 'شكل (١١) السجل الحفري يساعد في تتبع تطور الحياة', '٨٩', 11],
    ['science-3-0-09.jpg', 'شكل (١٢) الانقراض الجماعي', '٩٠', 12],
    ['science-3-0-22.jpg', 'شكل (١٣) الروابط التطورية بين الفيل الآسيوي والماموث', '٩٠', 13],
    ['science-3-0-11.jpg', 'شكل (١٤) وادي الحيتان', '٩٠', 14],
    ['science-3-0-12.jpg', 'شكل (١٥) الغابة المتحجرة', '٩٠', 15],
    ['science-3-0-13.jpg', 'شكل (١٦) تنوع أشكال الحياة', '٩١', 16],
    ['science-3-0-14.jpg', 'شكل (١٧) زواحف بحرية منقرضة', '٩١', 17],
    ['science-3-0-15.jpg', 'شكل (١٨) الانعزال الجغرافي', '٩١', 18],
    ['science-3-0-23.jpg', 'شكل (١٩) الانعزال الجغرافي وتنوع أشكال الحياة عبر الزمن', '٩١', 19],
    ['science-3-0-16.jpg', 'شكل (٢٠) الأطراف الأمامية في الإنسان والخفاش والحوت', '٩٢–٩٣', 20],
    ['science-3-0-17.jpg', 'شكل (٢١) الجناح في التيروصور والخفاش والفراشة', '٩٢–٩٣', 21],
    ['science-3-0-24.jpg', 'شكل (٢٢) التركيب الداخلي للجناح في التيروصور والخفاش والفراشة', '٩٢–٩٣', 22],
    ['science-3-0-18.jpg', 'شكل (٢٣) الثيروبودا المنقرض', '٩٣', 23],
    ['science-3-0-25.jpg', 'شكل (٢٤) الأركيوبتركس المنقرض', '٩٣', 24]
  ];
  /* ترتيب الكروت = ترتيب أرقام الأشكال في الكتاب، عشان القراءة العربية (يمين ← شمال) تمشي ١ → ٢٤ */
  FIGS.sort(function (a, b) { return a[3] - b[3]; });


  var EX = [
    {
      q: 'الحفرية هي…',
      opts: ['بقايا أو آثار كائنات عاشت في عصور جيولوجية واتحفظت', 'أي صخر قديم في باطن الأرض', 'أي عظمة من حيوان بيموت النهارده'],
      ans: 0,
      why: 'الحفرية بقايا أو آثار كائنات عاشت في عصور جيولوجية، واتحفظت نتيجة ظروف بيئية خاصة بعد موت الكائن (ص٨٦).'
    },
    {
      q: 'الكهرمان بيتكوّن من إيه؟',
      opts: ['تصلّب الراتنج اللي بتفرزه بعض الأشجار', 'تصلّب القار الطبيعي', 'تجمّد الماء في الجليد الدائم'],
      ans: 0,
      why: 'الكهرمان مادة بتنتج عن تصلّب الراتنج، والراتنج مادة لزجة بتفرزها بعض الأشجار (ص٨٦).'
    },
    {
      q: 'لقيت أثر قدم محفوظ في صخر. ده بيتصنّف…',
      opts: ['حفرية أثر', 'حفرية جسم', 'قالب'],
      ans: 0,
      why: 'حفريات الأثر هي آثار الأقدام والمسارات والجحور والفضلات المتحجرة، وبتدل على سلوك الكائن (ص٨٧).'
    },
    {
      q: 'في تتابع صخري ما اتعرضش لقلب، الطبقة الأعمق تكون…',
      opts: ['الأقدم', 'الأحدث', 'مش ممكن نعرف من العمق'],
      ans: 0,
      why: 'الطبقات العميقة أقدم من السطحية، والكائنات اللي حفرياتها في الطبقات الأعمق أقدم في الظهور (ص٨٩).'
    },
    {
      q: 'حفريات لافقاريات في طبقات أعمق من طبقات الفقاريات. ده بيدل على إن…',
      opts: ['معظم اللافقاريات ظهرت قبل معظم الفقاريات', 'الفقاريات ظهرت الأول', 'الطبقات دي اتقلبت'],
      ans: 0,
      why: 'لو اللافقاريات في طبقات أعمق، فهي أقدم في الظهور من الفقاريات (ص٨٩).'
    },
    {
      q: 'الانقراض الجماعي اللي حصل منذ نحو ٦٦ مليون سنة انقرض فيه…',
      opts: ['أكثر من ٧٥٪ من أنواع الكائنات اللي كانت موجودة', 'كل الكائنات الموجودة وقتها', 'أقل من ١٠٪ من الأنواع'],
      ans: 0,
      why: 'منذ نحو ٦٦ مليون سنة انقرض أكثر من ٧٥٪ من أنواع الكائنات، ومنها معظم أنواع الديناصورات (ص٩٠).'
    }
  ];

  function mount(root) {
    if (!root) return;
    if (!document.getElementById('azs-st-css')) {
      var st = document.createElement('style');
      st.id = 'azs-st-css';
      st.textContent = CSS;
      document.head.appendChild(st);
    }
    root.innerHTML = '';
    var store = readStore();
    var box = h('div', 'azs-st');

    /* ======================= ١) ترتيب الطبقات ======================= */
    var c1 = h('div', 'card');
    var h1 = h('h3', null, 'ترتيب الطبقات');
    h1.appendChild(page('٨٩'));
    c1.appendChild(h1);
    c1.appendChild(h('p', 'sub',
      'قدامك مقطع صخري. دوس على الطبقات بالترتيب من الأقدم للأحدث. القاعدة: الطبقة الأعمق هي الأقدم.'));

    var outcrop1 = h('div', 'outcrop');
    var depth1 = h('div', 'depth');
    depth1.appendChild(h('span', null, 'سطح'));
    depth1.appendChild(h('span', null, 'عمق'));
    var stack1 = h('div', 'stack');
    outcrop1.appendChild(depth1);
    outcrop1.appendChild(stack1);
    c1.appendChild(outcrop1);

    var row1 = h('div', 'row');
    var flipBtn = h('button', 'btn ghost', 'الطبقات مقلوبة');
    flipBtn.type = 'button';
    var resetBtn = h('button', 'btn ghost', 'من الأول');
    resetBtn.type = 'button';
    row1.appendChild(flipBtn);
    row1.appendChild(resetBtn);
    c1.appendChild(row1);

    var note1 = h('div', 'note');
    c1.appendChild(note1);
    box.appendChild(c1);

    var flipped = false;
    var seq = [];
    var order1 = [];
    var layerEls = [];

    function buildLayers() {
      stack1.innerHTML = '';
      layerEls = [];
      var disp = flipped ? LAYERS.slice().reverse() : LAYERS.slice();
      /* order1 = فهارس العرض بالترتيب الصحيح من الأقدم للأحدث */
      order1 = [];
      for (var i = 0; i < disp.length; i++) order1.push(i);
      if (!flipped) order1.reverse();          /* العادي: الأعمق (آخر عرض) هو الأقدم */
      /* إذا اتقلبت الطبقات: اللي بقى فوق هو الأقدم، فترتيب العرض نفسه هو الصح */
      seq = [];
      disp.forEach(function (ly, i) {
        var el = h('button', 'layer');
        el.type = 'button';
        el.style.background = ly.col;
        var nm = h('span', 'nm');
        var lt = h('span', 'lt', LETTERS[i]);
        nm.appendChild(lt);
        nm.appendChild(h('span', null, ly.name));
        el.appendChild(nm);
        el.appendChild(h('span', 'rk', ''));
        el.addEventListener('click', function () { pick(i, el); });
        stack1.appendChild(el);
        layerEls.push(el);
      });
      note1.className = 'note';
      note1.textContent = flipped
        ? 'دلوقتي الطبقات اتقلبت (اتعرضت لطي). اللي بقى فوق هو الأقدم، فالقاعدة بتتغيّر. رتّب من فوق لتحت.'
        : 'دي الحالة العادية: الطبقة الأعمق هي الأقدم، فترتيبك لازم يبدأ من تحت.';
    }

    function pick(i, el) {
      if (el.className.indexOf('done') >= 0) return;
      var want = order1[seq.length];
      if (i === want) {
        el.className = 'layer done';
        el.querySelector('.rk').textContent = 'ترتيب ' + ar(seq.length + 1);
        seq.push(i);
        if (seq.length === order1.length) {
          store.ord = 1; writeStore(store);
          note1.className = 'note ok';
          note1.textContent = flipped
            ? 'تمام. في المقطع المقلوب، الطبقة اللي فوق هي الأقدم. عشان كده لازم نتأكد إن الطبقات ما اتعرضتش لقلب أو طي قبل ما نحكم.'
            : 'تمام. الطبقة (هـ) هي أعمق طبقة، فهي الأقدم، والطبقة (أ) اللي على السطح هي الأحدث (ص٨٩).';
        }
      } else {
        el.className = 'layer bad';
        setTimeout(function () { if (el.className.indexOf('done') < 0) el.className = 'layer'; }, 420);
        note1.className = 'note';
        note1.textContent = flipped
          ? 'مش الترتيب. في المقطع المقلوب، الأقدم بقى فوق.'
          : 'مش الترتيب. ابدأ من الطبقة اللي تحت خالص، لأنها الأقدم.';
      }
    }

    flipBtn.addEventListener('click', function () {
      flipped = !flipped;
      flipBtn.className = flipped ? 'btn' : 'btn ghost';
      flipBtn.textContent = flipped ? 'رجّع الطبقات طبيعية' : 'الطبقات مقلوبة';
      buildLayers();
    });
    resetBtn.addEventListener('click', buildLayers);
    buildLayers();

    /* ======================= ٢) حفرية مرشدة ======================= */
    var c2 = h('div', 'card');
    var h2 = h('h3', null, 'نفس الحفرية = نفس العمر');
    h2.appendChild(page('٨٩'));
    c2.appendChild(h2);
    c2.appendChild(h('p', 'sub',
      'مقطع أ ومقطع ب في مكانين مختلفين. الطبقة اللي فيها نفس الحفرية المميزة ليها نفس العمر النسبي، حتى لو مش على نفس العمق.'));

    var q2 = h('div', 'q');
    c2.appendChild(q2);
    var cols2 = h('div', 'cols');
    var colA = h('div');
    var colB = h('div');
    colA.appendChild(h('div', 'colh', 'مقطع أ'));
    colB.appendChild(h('div', 'colh', 'مقطع ب'));
    var stA = h('div', 'stack');
    var stB = h('div', 'stack');
    colA.appendChild(stA);
    colB.appendChild(stB);
    cols2.appendChild(colA);
    cols2.appendChild(colB);
    c2.appendChild(cols2);
    var srcfig2 = h('div', 'sub');
    srcfig2.style.marginTop = '8px';
    srcfig2.textContent = 'الحفريات دي ظاهرة في أشكال الدرس: شكل (٣) ص٨٦، وشكل (١١) ص٨٩.';
    c2.appendChild(srcfig2);
    var note2 = h('div', 'note');
    note2.textContent = 'دوس على الطبقة الصح في مقطع ب.';
    c2.appendChild(note2);
    box.appendChild(c2);

    var ROUNDS = [
      { q: 'الطبقة (أ٢) فيها أمونيت. أي طبقة في مقطع ب ليها نفس العمر النسبي؟', ans: 2, done: false },
      { q: 'الطبقة (أ١) فيها نبات. أي طبقة في مقطع ب ليها نفس العمر النسبي؟', ans: 1, done: false },
      { q: 'أي طبقة في مقطع ب هي الأقدم؟', ans: 3, done: false }
    ];
    var r2 = 0, matched = 0;
    var bEls = [];

    function build2() {
      stA.innerHTML = ''; stB.innerHTML = '';
      SEC_A.forEach(function (ly, i) {
        var el = h('div', 'layer');
        el.style.background = i % 2 ? '#e8dcc0' : '#dfe6d2';
        el.style.cursor = 'default';
        var nm = h('span', 'nm');
        nm.appendChild(h('span', 'lt', 'أ' + ar(i + 1)));
        el.appendChild(nm);
        el.appendChild(h('span', 'foss', 'حفرية ' + ly.f));
        stA.appendChild(el);
      });
      bEls = [];
      SEC_B.forEach(function (ly, i) {
        var el = h('button', 'layer');
        el.type = 'button';
        el.style.background = i % 2 ? '#e8dcc0' : '#dfe6d2';
        var nm = h('span', 'nm');
        nm.appendChild(h('span', 'lt', 'ب' + ar(i + 1)));
        el.appendChild(nm);
        el.appendChild(h('span', 'foss', 'حفرية ' + ly.f));
        el.addEventListener('click', function () { pick2(i, el); });
        stB.appendChild(el);
        bEls.push(el);
      });
      q2.textContent = ar(r2 + 1) + ') ' + ROUNDS[r2].q;
    }

    function pick2(i, el) {
      var R = ROUNDS[r2];
      if (R.done) return;
      if (i === R.ans) {
        R.done = true;
        el.className = 'layer done';
        matched++;
        store.match = Math.max(store.match, matched);
        writeStore(store);
        note2.className = 'note ok';
        note2.textContent = 'صح. الحفرية المميزة هي اللي ربطت الطبقتين ببعض، مش العمق.';
        if (matched === ROUNDS.length) {
          note2.textContent = 'خلصت. الحفرية المرشدة بتخلينا نطابق طبقات في أماكن مختلفة، والطبقة الأعمق في نفس المقطع هي الأقدم (ص٨٩).';
        } else {
          setTimeout(function () {
            r2 = ROUNDS.findIndex(function (x) { return !x.done; });
            if (r2 >= 0) build2();
          }, 700);
        }
      } else {
        el.className = 'layer bad';
        setTimeout(function () { if (el.className.indexOf('done') < 0) el.className = 'layer'; }, 420);
        note2.className = 'note';
        note2.textContent = 'دور على نفس الحفرية في مقطع ب. لو مش موجودة، شوف مين الأعمق.';
      }
    }
    build2();

    /* ======================= ٣) تصنيف الحفريات ======================= */
    var c3 = h('div', 'card');
    var h3 = h('h3', null, 'صنّف الحفرية');
    h3.appendChild(page('٨٦–٨٧'));
    c3.appendChild(h3);
    c3.appendChild(h('p', 'sub', 'اقرا الوصف، وبعدها اختار النوع الصح. خمس أنواع من الكتاب.'));
    var itemEl = h('div', 'item');
    c3.appendChild(itemEl);
    var binsEl = h('div', 'bins');
    c3.appendChild(binsEl);
    var note3 = h('div', 'note');
    c3.appendChild(note3);
    box.appendChild(c3);

    var ci = 0, clsDone = 0, binEls = [];
    BINS.forEach(function (b, i) {
      var el = h('button', 'bin', b);
      el.type = 'button';
      el.addEventListener('click', function () { pick3(i, el); });
      binsEl.appendChild(el);
      binEls.push(el);
    });

    function renderItem() {
      itemEl.textContent = ar(ci + 1) + ') ' + ITEMS[ci].t;
      binEls.forEach(function (b) { b.className = 'bin'; b.disabled = false; });
      note3.className = 'note';
      note3.textContent = 'فيه ' + ar(ITEMS.length) + ' أمثلة. صحّحت ' + ar(clsDone) + ' لحد دلوقتي.';
    }
    function pick3(i, el) {
      var it = ITEMS[ci];
      if (i === it.a) {
        el.className = 'bin ok';
        binEls.forEach(function (b) { b.disabled = true; });
        clsDone++;
        store.cls = Math.max(store.cls, clsDone);
        writeStore(store);
        note3.className = 'note ok';
        note3.textContent = 'صح. ' + it.why;
        setTimeout(function () {
          if (ci < ITEMS.length - 1) { ci++; renderItem(); }
          else {
            itemEl.textContent = 'خلصت الـ' + ar(ITEMS.length) + ' أمثلة.';
            note3.className = 'note ok';
            note3.textContent = 'كده عندك خمس أنواع: حفرية جسم، حفرية أثر، طابع، قالب، ومتحجرة (ص٨٦–٨٧).';
          }
        }, 1200);
      } else {
        el.className = 'bin bad';
        note3.className = 'note';
        note3.textContent = 'مش النوع ده. فكّر: ده جزء من جسم الكائن، ولا أثر لسلوكه، ولا انطباع، ولا تجويف، ولا أنسجة اتحولت لمعادن؟';
      }
    }
    renderItem();

    /* ======================= ٤) الحفرية بتحكي ======================= */
    var c4 = h('div', 'card');
    var h4 = h('h3', null, 'الحفرية بتحكي');
    h4.appendChild(page('٨٦، ٩٠'));
    c4.appendChild(h4);
    c4.appendChild(h('p', 'sub', 'فين بتتحفظ الحفرية؟ دوس على الوسط وشوف. وبعدها شوف الحفرية بتقولنا إيه عن المكان.'));
    var chips4 = h('div', 'clicks');
    c4.appendChild(chips4);
    var pane4 = h('div', 'pane');
    c4.appendChild(pane4);
    var envBtns = [];
    ENVS.forEach(function (e, i) {
      var b = h('button', 'chip', e.k);
      b.type = 'button';
      b.addEventListener('click', function () {
        envBtns.forEach(function (x) { x.className = 'chip'; });
        b.className = 'chip on';
        pane4.innerHTML = '';
        pane4.appendChild(h('b', null, e.k + ': '));
        pane4.appendChild(document.createTextNode(e.d + ' '));
        pane4.appendChild(page(e.p));
      });
      chips4.appendChild(b);
      envBtns.push(b);
    });
    envBtns[0].click();

    var egy1 = h('div', 'egy');
    var im1 = document.createElement('img');
    im1.src = FIGDIR + 'science-3-0-11.jpg';
    im1.alt = 'وادي الحيتان بالفيوم';
    im1.loading = 'lazy';
    var p1 = h('p');
    p1.appendChild(h('b', null, 'وادي الحيتان (الفيوم): '));
    p1.appendChild(document.createTextNode('هياكل حيتان بدائية محفوظة هناك، معناها إن المنطقة دي كانت مغطاة بمياه بحر قديم. '));
    p1.appendChild(page('٩٠'));
    egy1.appendChild(im1);
    egy1.appendChild(p1);
    c4.appendChild(egy1);

    var egy2 = h('div', 'egy');
    var im2 = document.createElement('img');
    im2.src = FIGDIR + 'science-3-0-12.jpg';
    im2.alt = 'الغابة المتحجرة';
    im2.loading = 'lazy';
    var p2 = h('p');
    p2.appendChild(h('b', null, 'الغابة المتحجرة (القاهرة): '));
    p2.appendChild(document.createTextNode('جذوع متحجرة معناها إن المكان ده كان غابة رطبة، والمناخ اتغيّر من رطب لجاف. '));
    p2.appendChild(page('٩٠'));
    egy2.appendChild(im2);
    egy2.appendChild(p2);
    c4.appendChild(egy2);

    var h4b = h('h3', null, 'الانقراض الجماعي');
    h4b.style.marginTop = '16px';
    h4b.appendChild(page('٩٠'));
    c4.appendChild(h4b);
    var p4b = h('p', 'sub', 'من كل ١٠٠ نوع كان موجود وقتها، فضل أقل من ٢٥ نوع. الباقي انقرض.');
    c4.appendChild(p4b);
    var bar4 = h('div', 'bar');
    for (var bi = 0; bi < 100; bi++) {
      var cell = h('div', 'cell' + (bi < 75 ? ' gone' : ''));
      bar4.appendChild(cell);
    }
    c4.appendChild(bar4);
    var lg4 = h('div', 'sub');
    lg4.style.marginTop = '6px';
    lg4.textContent = 'الوردي: أنواع انقرضت · الأخضر: أنواع فضلت';
    c4.appendChild(lg4);
    var kv4 = h('div', 'kvrow');
    var k1 = h('div', 'kv'); var b1 = h('b', null, 'أكثر من ٧٥٪'); b1.style.fontSize = '13px'; k1.appendChild(b1); k1.appendChild(h('span', null, 'من الأنواع انقرضت'));
    var k2 = h('div', 'kv'); k2.appendChild(h('b', null, '٢٥٪')); k2.appendChild(h('span', null, 'فضلت: ٢٥ من ١٠٠'));
    var k3 = h('div', 'kv'); k3.appendChild(h('b', null, '٦٦')); k3.appendChild(h('span', null, 'مليون سنة من دلوقتي'));
    kv4.appendChild(k1); kv4.appendChild(k2); kv4.appendChild(k3);
    c4.appendChild(kv4);
    c4.appendChild(h('div', 'note',
      'من بين اللي انقرض: معظم أنواع الديناصورات. والعلماء بيفسّروا الانقراضات الجماعية بفرضيات: نيازك، تغيّر مناخي، نشاط بركاني، وتغيّر مستوى البحار (ص٩٠).'));
    box.appendChild(c4);

    /* ======================= ٥) أشكال الدرس ======================= */
    var c5 = h('div', 'card');
    var h5 = h('h3', null, 'أشكال الدرس');
    h5.appendChild(page('٨٦–٩٣'));
    c5.appendChild(h5);
    c5.appendChild(h('p', 'sub', 'أشكال الكتاب نفسه، من صفحات الدرس.'));
    var figs = h('div', 'figs');
    FIGS.forEach(function (f) {
      var fig = h('figure');
      var img = document.createElement('img');
      img.src = FIGDIR + f[0];
      img.alt = f[1];
      img.loading = 'lazy';
      fig.appendChild(img);
      var cap = h('figcaption', null, f[1] + ' ');
      cap.appendChild(page(f[2]));
      fig.appendChild(cap);
      figs.appendChild(fig);
    });
    c5.appendChild(figs);
    box.appendChild(c5);

    /* ======================= ٦) التدريبات ======================= */
    var c6 = h('div', 'card');
    c6.appendChild(h('h3', null, 'تدريبات سريعة'));
    var exWrap = h('div');
    c6.appendChild(exWrap);
    box.appendChild(c6);

    var ei = 0, solved = false;
    function renderEx() {
      exWrap.innerHTML = '';
      var e = EX[ei];
      solved = false;
      exWrap.appendChild(h('div', 'q', ar(ei + 1) + ') ' + e.q));
      var fb = h('div', 'fb');
      e.opts.forEach(function (o, idx) {
        var b = h('button', 'opt', o);
        b.type = 'button';
        b.addEventListener('click', function () {
          if (solved) return;
          if (idx === e.ans) {
            solved = true;
            b.className = 'opt ok';
            fb.className = 'fb ok show';
            fb.textContent = 'صح. ' + e.why;
            store.ok = Math.max(store.ok, ei + 1);
            writeStore(store);
            prog.textContent = 'حلّيت ' + ar(store.ok) + ' من ' + ar(EX.length);
          } else {
            b.className = 'opt bad';
            b.disabled = true;
            fb.className = 'fb bad show';
            fb.textContent = 'مش الإجابة. ارجع للكارت اللي فوق، وبعدها اختار.';
          }
        });
        exWrap.appendChild(b);
      });
      exWrap.appendChild(fb);
      var nav = h('div', 'exnav');
      var nb = h('button', 'btn', ei === EX.length - 1 ? 'إعادة من الأول' : 'السؤال التالي');
      nb.type = 'button';
      nb.addEventListener('click', function () {
        ei = ei === EX.length - 1 ? 0 : ei + 1;
        renderEx();
      });
      var prog = h('div', 'prog', 'حلّيت ' + ar(store.ok) + ' من ' + ar(EX.length));
      nav.appendChild(nb); nav.appendChild(prog);
      exWrap.appendChild(nav);
    }
    renderEx();

    box.appendChild(h('div', 'src',
      'المصدر: كتاب العلوم — الثالث الإعدادي — الترم الأول — درس السجل الحفري (ص٨٥–٩٤): أنواع الحفريات، أوساط الحفظ، السجل الحفري، الانقراض الجماعي.'));
    root.appendChild(box);
  }

  NS.labs['lab-strata'] = {
    id: 'lab-strata',
    title: 'معمل السجل الحفري',
    unit: 'الوحدة الرابعة — تاريخ كوكب الأرض',
    mount: mount
  };

  function auto() {
    var nodes = document.querySelectorAll('[data-science-lab="lab-strata"]');
    for (var i = 0; i < nodes.length; i++) mount(nodes[i]);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto);
  else auto();
})();
