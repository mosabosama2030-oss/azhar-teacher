/* =====================================================================
   معمل العلوم التفاعلي — وحدة الأزمنة الجيولوجية
   ملف مستقل: لا يعتمد على أي مكتبة خارجية، ولا يلمس ملفات المحرك.
   الاستخدام عند الدمج:
     <script src="lab-geotime.js"></script>
     <div data-science-lab="lab-geotime"></div>
   أو: AzharScience.labs['lab-geotime'].mount(el)
   المصدر: كتاب العلوم — الثالث الإعدادي — الترم الأول — درس الأزمنة الجيولوجية
     ص٩٦  : السجل الصخري، وحدات الزمن (دهور ← حقب ← عصور ← أزمنة)، حقب الحياة الظاهرة
     ص٩٧  : دهر الأركي، نشاط الخط الزمني بمقياس ١ سم = ٥٠٠ مليون سنة
     ص٩٨  : أنواع الصخور، أدلة الطبقات، الانقراض من الحفريات
     ص٩٩  : العمر النسبي، قانون التعاقب الطبقي، الحفريات المرشدة
     ص١٠٠ : العمر المطلق، النشاط الإشعاعي، عمر النصف
     ص١٠١ : الزركون وعمر الأرض نحو ٤٫٦ مليار سنة
     ص١٠٢ : تطبيقات الترتيب
   ===================================================================== */
(function () {
  'use strict';
  var NS = (window.AzharScience = window.AzharScience || { labs: {}, widgets: {} });
  if (!NS.labs) NS.labs = {};

  var STORE = 'azs-lab-geotime:v1';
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
  function arDec(x) {
    return ar(String(x).replace('.', '٫'));
  }

  var CSS = [
    '.azs-gt{font-family:"Segoe UI",Tahoma,"Noto Naskh Arabic",serif;direction:rtl;color:#12211b;}',
    '.azs-gt *{box-sizing:border-box;}',
    '.azs-gt .card{background:#fff;border:1px solid #e6e1d3;border-radius:20px;padding:16px;margin-bottom:14px;}',
    '.azs-gt h3{margin:0 0 6px;font-size:17px;color:#3a2a0c;}',
    '.azs-gt .sub{font-size:12.5px;color:#6c7c74;line-height:1.8;margin:0;}',
    '.azs-gt .pg{font-size:11px;color:#a5831f;border:1px solid #e6d29a;background:#fdf6e3;border-radius:999px;padding:1px 7px;white-space:nowrap;}',
    '.azs-gt .ctrl{background:#f7f4ec;border:1px solid #e6e1d3;border-radius:14px;padding:10px 12px;margin-top:12px;}',
    '.azs-gt .ctrl label{display:flex;justify-content:flex-start;gap:10px;font-size:12.5px;font-weight:700;color:#7a5410;margin-bottom:8px;}',
    '.azs-gt .ctrl output{color:#3a2a0c;font-size:13.5px;font-weight:700;unicode-bidi:isolate;}',
    '.azs-gt input[type=range]{width:100%;accent-color:#a5761f;}',
    '.azs-gt .ruler{position:relative;height:54px;margin-top:10px;direction:ltr;}',
    '.azs-gt .ruler .line{position:absolute;left:0;right:0;top:26px;height:3px;background:#d8cfb8;border-radius:2px;}',
    '.azs-gt .ruler .tick{position:absolute;top:18px;width:1px;height:12px;background:#c3b799;}',
    '.azs-gt .ruler .tick b{position:absolute;top:14px;left:50%;transform:translateX(-50%);font-size:9.5px;color:#8a7f66;font-weight:400;white-space:nowrap;}',
    '.azs-gt .ruler .mk{position:absolute;top:6px;width:3px;height:34px;background:#a5761f;border-radius:2px;transition:left .25s ease;}',
    '.azs-gt .ruler .mkl{position:absolute;top:-8px;font-size:10px;color:#7a5410;white-space:nowrap;transform:translateX(-50%);}',
    '.azs-gt .stack{display:flex;height:30px;border-radius:10px;overflow:hidden;border:1px solid #e6e1d3;margin-top:12px;direction:ltr;}',
    '.azs-gt .stack i{display:block;height:100%;}',
    '.azs-gt .ends{display:flex;justify-content:space-between;font-size:10.5px;color:#8a7f66;margin-top:5px;direction:ltr;}',
    '.azs-gt .legend{margin-top:12px;}',
    '.azs-gt .lg{display:flex;align-items:center;gap:8px;padding:7px 9px;border:1px solid #eee7d6;border-radius:10px;margin-bottom:6px;cursor:pointer;background:#fbf9f3;}',
    '.azs-gt .lg.on{border-color:#a5761f;background:#fdf6e3;}',
    '.azs-gt .lg i{width:10px;height:10px;border-radius:3px;flex:0 0 auto;}',
    '.azs-gt .lg b{font-size:12.5px;color:#3a2a0c;font-weight:700;}',
    '.azs-gt .lg span{font-size:11px;color:#7c7361;margin-inline-start:auto;unicode-bidi:isolate;}',
    '.azs-gt .read{display:flex;gap:10px;margin-top:12px;flex-wrap:wrap;}',
    '.azs-gt .kv{flex:1 1 28%;background:#f7f4ec;border:1px solid #e6e1d3;border-radius:12px;padding:9px 10px;text-align:center;}',
    '.azs-gt .kv b{display:block;font-size:15px;color:#3a2a0c;}',
    '.azs-gt .kv span{font-size:11px;color:#6c7c74;}',
    '.azs-gt .note{margin-top:12px;background:#fdf6e3;border:1px solid #ecdcae;border-radius:12px;padding:10px 12px;font-size:12.5px;line-height:1.9;color:#6b4f12;}',
    '.azs-gt .hint{font-size:11.5px;color:#6c7c74;margin-top:10px;line-height:1.8;}',
    '.azs-gt .btn{background:#3a2a0c;color:#fff;border:0;border-radius:12px;padding:9px 15px;font-size:12.5px;font-family:inherit;cursor:pointer;}',
    '.azs-gt .btn.ghost{background:#f7f4ec;color:#3a2a0c;border:1px solid #e6e1d3;}',
    '.azs-gt .row{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:12px;}',
    '.azs-gt .layers{margin-top:12px;border:1px solid #e6e1d3;border-radius:12px;overflow:hidden;}',
    '.azs-gt .layer{display:flex;align-items:center;gap:8px;padding:11px 12px;font-size:12.5px;cursor:pointer;border-bottom:1px solid rgba(255,255,255,.5);color:#fff;}',
    '.azs-gt .layer:last-child{border-bottom:0;}',
    '.azs-gt .layer.sel{outline:3px solid #fff;outline-offset:-3px;box-shadow:inset 0 0 0 3px #fff;}',
    '.azs-gt .layer b{font-size:12px;opacity:.95;}',
    '.azs-gt .layer em{font-style:normal;margin-inline-start:auto;background:rgba(255,255,255,.85);color:#3a2a0c;border-radius:999px;padding:1px 7px;font-size:10.5px;}',
    '.azs-gt .decay{display:flex;flex-wrap:wrap;gap:4px;margin-top:12px;}',
    '.azs-gt .decay i{width:13px;height:13px;border-radius:3px;background:#c98a2e;}',
    '.azs-gt .decay i.gone{background:#eee7d6;}',
    '.azs-gt .figs{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px;}',
    '.azs-gt figure{margin:0;background:#f7f4ec;border:1px solid #e6e1d3;border-radius:14px;overflow:hidden;}',
    '.azs-gt figure img{display:block;width:100%;height:128px;object-fit:contain;background:#fff;}',
    '.azs-gt figcaption{font-size:11px;color:#6c7c74;padding:7px 9px;line-height:1.6;}',
    '.azs-gt .q{font-size:13.5px;font-weight:700;line-height:1.8;margin-bottom:9px;}',
    '.azs-gt .opt{display:block;width:100%;text-align:right;border:1px solid #e6e1d3;background:#f7f4ec;border-radius:12px;',
    'padding:9px 11px;margin-bottom:7px;font-size:13px;font-family:inherit;cursor:pointer;color:#12211b;}',
    '.azs-gt .opt:hover{background:#fff;}',
    '.azs-gt .opt.ok{background:#a5761f;border-color:#a5761f;color:#fff;}',
    '.azs-gt .opt.bad{background:#fbe9e5;border-color:#b4452f;color:#b4452f;}',
    '.azs-gt .fb{display:none;font-size:12.5px;line-height:1.8;border-radius:12px;padding:10px 12px;margin-top:4px;}',
    '.azs-gt .fb.show{display:block;}',
    '.azs-gt .fb.ok{background:#fdf6e3;border:1px solid #ecdcae;color:#6b4f12;}',
    '.azs-gt .fb.bad{background:#fdf1ee;border:1px solid #f2d3cb;color:#8e3a28;}',
    '.azs-gt .exnav{display:flex;justify-content:space-between;align-items:center;margin-top:10px;gap:10px;}',
    '.azs-gt .prog{font-size:12px;color:#6c7c74;}',
    '.azs-gt .src{font-size:11px;color:#6c7c74;margin-top:8px;line-height:1.7;}',
    '@media (max-width:430px){.azs-gt .kv{flex:1 1 30%;padding:8px 6px;}.azs-gt .kv b{font-size:13.5px;}.azs-gt .kv span{font-size:10px;}}'
  ].join('');

  var EARTH = 4600;   /* مليون سنة — ص١٠١ */
  var PHAN = 541;     /* بداية دهر الحياة الظاهرة — مقياس الزمن الجيولوجي، ص٩٦ */
  var ERAS = [
    { id: 'paleo', name: 'حقبة الحياة القديمة', from: 541, to: 252, color: '#8c6239',
      note: 'أقدم حقب دهر الحياة الظاهرة: من ٥٤١ إلى ٢٥٢ مليون سنة (ص٩٦).' },
    { id: 'meso', name: 'حقبة الحياة المتوسطة', from: 252, to: 66, color: '#5f8a6a',
      note: 'الحقبة الوسطى: من ٢٥٢ إلى ٦٦ مليون سنة، وفي آخرها انقرضت الديناصورات (ص٩٦، ص٩٨).' },
    { id: 'ceno', name: 'حقبة الحياة الحديثة', from: 66, to: 0, color: '#c8a53c',
      note: 'أحدث حقبة: من ٦٦ مليون سنة إلى الآن، وفيها تنوعت الثدييات (ص٩٦).' }
  ];

  var EX = [
    { q: 'ترتيب وحدات الزمن الجيولوجي من الأكبر للأصغر؟',
      opts: ['دهور، ثم حقب، ثم عصور، ثم أزمنة', 'أزمنة، ثم عصور، ثم حقب، ثم دهور', 'حقب، ثم دهور، ثم أزمنة، ثم عصور'], ans: 0,
      why: 'الكتاب (ص٩٦): الوحدات من الأكبر للأصغر: دهور ← حقب ← عصور ← أزمنة.' },
    { q: 'إيه اللي يميز دهر الأركي؟',
      opts: ['تكوّن الأرض ونشاط بركاني شديد، وما كانتش فيه حياة', 'ظهور الإنسان الأول', 'تنوع النباتات والحيوانات'], ans: 0,
      why: 'دهر الأركي هو أقدم الدهور: الأرض اتكوّنت فيه وكان نشاط بركاني شديد، وما كانتش فيه حياة (ص٩٧).' },
    { q: 'عينة فيها ١٠٠ جرام من عنصر مشع، وعمر النصف ١٠ سنين. لو فضل منها ٢٥ جرام، يبقى مرت كام فترة عمر نصف؟',
      opts: ['فترتين', 'فترة واحدة', 'أربع فترات'], ans: 0,
      why: '١٠٠ ← ٥٠ (فترة) ← ٢٥ (فترتين). يعني ٢٥ جرام = فترتين، والعمر ٢٠ سنة (ص١٠٠).' },
    { q: 'الحفريات المرشدة هي حفريات لكائنات…',
      opts: ['عاشت مدة قصيرة، وانتشرت جغرافيًا في مناطق واسعة، وبعدها انقرضت', 'عاشت ملايين السنين في مكان واحد', 'لسه موجودة لحد دلوقتي في نفس المنطقة'], ans: 0,
      why: 'الحفريات المرشدة بتعيش فترة قصيرة وتنتشر جغرافيًا ثم تنقرض، وعشان كده بتحدد عمر الطبقة (ص٩٩).' },
    { q: 'عمر الأرض اللي توصّل له العلماء نحو كام؟',
      opts: ['٤٫٦ مليار سنة', '٤٫٦ مليون سنة', '٦٦ مليون سنة'], ans: 0,
      why: 'الدراسات الحديثة (ص١٠١): عمر الأرض نحو ٤٫٦ مليار سنة، وأقدم بلورات الزركون نحو ٤٫٤ مليار سنة.' }
  ];

  function readStore() {
    var s = { v: 1, ok: 0 };
    try {
      var raw = localStorage.getItem(STORE);
      if (!raw) return s;
      var p = JSON.parse(raw);
      if (!p || typeof p !== 'object' || p.v !== 1) return s;
      var ok = parseInt(p.ok, 10);
      if (isFinite(ok) && ok >= 0) s.ok = Math.min(ok, EX.length);
    } catch (e) { }
    return s;
  }
  function writeStore(s) {
    try { localStorage.setItem(STORE, JSON.stringify({ v: 1, ok: s.ok })); } catch (e) { }
  }

  /* أدلة من ص٩٨ — الاستنتاج من الدليل */
  var EV = [
    { text: 'جبال البحر الأحمر وجبل العوينات مكوّنة من صخور نارية (جرانيت) وصخور متحولة.',
      opts: ['الجبال دي من أقدم أجزاء القشرة الأرضية، وصخورها اتكوّنت في أعماق الأرض',
        'المنطقة كانت بحر قديم وبعدها ارتفعت',
        'حصل انقراض جماعي مفاجئ في المنطقة'],
      ans: 0,
      why: 'الجرانيت بيتكوّن من تبرّد الصهارة، والمتحولة بتتكوّن بحرارة وضغط شديدين، فالنتيجة إن الصخور دي من أقدم اللي على الأرض (ص٩٨).' },
    { text: 'غطاء من البازلت بيعلو الحجر الجيري في منطقة أبو رواش.',
      opts: ['المنطقة كانت بيئة بحرية الأول، وبعدها حصل نشاط بركاني غطّى الصخور بالبازلت',
        'المنطقة كانت صحرا على طول',
        'البازلت اتكوّن من ترسيب أملاح البحر'],
      ans: 0,
      why: 'الحجر الجيري صخر رسوبي بيتكوّن غالبًا في قاع بحري، ووجود البازلت فوقه بيدل على نشاط بركاني حصل بعده (ص٩٨).' },
    { text: 'حفريات بحرية موجودة على قمم جبال الهيمالايا.',
      opts: ['الجبال كانت قاع بحر قديم وبعدها ارتفعت',
        'الكائنات البحرية كانت عايشة على القمم',
        'الحفريات وصلت القمم مع الرياح'],
      ans: 0,
      why: 'الحفريات البحرية مش بتتكوّن غير في قاع البحر، ووجودها على القمم معناه إن المكان كان بحر وبعدها ارتفع (ص٩٨).' },
    { text: 'حفريات الديناصورات موجودة في طبقة محددة، وبعدها بتختفي تمامًا في الطبقات اللي فوقها.',
      opts: ['انقراض جماعي مفاجئ بسبب كارثة زي نيزك أو تغيّر مناخي كبير',
        'الديناصورات هاجرت لطبقة أعلى',
        'الحفريات ما اتكوّنتش أصلًا في الطبقات العليا'],
      ans: 0,
      why: 'اختفاء الحفريات من طبقة لللي فوقها بيدل على انقراضها، والانقراض الجماعي حصل منذ نحو ٦٦ مليون سنة (ص٩٠ و٩٨).' }
  ];

  function mount(root) {
    if (!root) return;
    if (!document.getElementById('azs-gt-css')) {
      var st = document.createElement('style');
      st.id = 'azs-gt-css';
      st.textContent = CSS;
      document.head.appendChild(st);
    }
    root.innerHTML = '';
    var store = readStore();
    var box = h('div', 'azs-gt');

    /* ------------------------- ١) سلّم المسطرة ------------------------- */
    var c1 = h('div', 'card');
    c1.appendChild(h('h3', null, 'سلّم المسطرة'));
    c1.appendChild(h('p', 'sub',
      'الكتاب بيرسم تاريخ الأرض على خط بمقياس ١ سم = ٥٠٠ مليون سنة. حرّك المسطرة وشوف كل طول بيمثل كام سنة.'));

    var ctrl1 = h('div', 'ctrl');
    var lab1 = h('label');
    lab1.appendChild(document.createTextNode('طول الخط: '));
    var out1 = h('output');
    lab1.appendChild(out1);
    var in1 = document.createElement('input');
    in1.type = 'range'; in1.min = 0.5; in1.max = 10; in1.step = 0.5; in1.value = 4;
    in1.setAttribute('aria-label', 'طول الخط بالسنتيمتر');
    ctrl1.appendChild(lab1); ctrl1.appendChild(in1);
    c1.appendChild(ctrl1);

    var ruler = h('div', 'ruler');
    var rline = h('div', 'line');
    ruler.appendChild(rline);
    for (var t = 1; t <= 10; t++) {
      var tk = h('div', 'tick');
      tk.style.left = (t * 10) + '%';
      var tb = h('b', null, ar(t));
      tk.appendChild(tb);
      ruler.appendChild(tk);
    }
    var mk = h('div', 'mk');
    var mkl = h('div', 'mkl');
    ruler.appendChild(mk); ruler.appendChild(mkl);
    c1.appendChild(ruler);

    var read1 = h('div', 'read');
    var kv1a = h('div', 'kv'); var v1a = h('b', null, ''); kv1a.appendChild(v1a); kv1a.appendChild(h('span', null, 'طول الخط'));
    var kv1b = h('div', 'kv'); var v1b = h('b', null, ''); kv1b.appendChild(v1b); kv1b.appendChild(h('span', null, 'الزمن'));
    var kv1c = h('div', 'kv'); var v1c = h('b', null, ''); kv1c.appendChild(v1c); kv1c.appendChild(h('span', null, 'بالمليار سنة'));
    read1.appendChild(kv1a); read1.appendChild(kv1b); read1.appendChild(kv1c);
    c1.appendChild(read1);

    var note1 = h('div', 'note');
    c1.appendChild(note1);
    c1.appendChild(h('div', 'hint',
      'عشان تمثّل تاريخ الأرض كله (٤٦٠٠ مليون سنة) على نفس المقياس، محتاج خط طوله ٩٫٢ سم. الـ٤ سم بتمثل ٢٠٠٠ مليون سنة، يعني ٢ مليار سنة (نشاط ص٩٧).'));

    function paint1() {
      var cm = parseFloat(in1.value);
      var my = cm * 500;
      var bn = my / 1000;
      out1.textContent = arDec(cm) + ' سم';
      mk.style.left = (cm * 10) + '%';
      mkl.style.left = (cm * 10) + '%';
      mkl.textContent = arDec(cm) + ' سم';
      v1a.textContent = arDec(cm) + ' سم';
      v1b.textContent = ar(my) + ' مليون سنة';
      v1c.textContent = arDec(bn);
      if (cm <= 2) note1.textContent = 'خط قصير = زمن قصير: ' + ar(my) + ' مليون سنة بس.';
      else if (cm < 9.2) note1.textContent = ar(my) + ' مليون سنة، وده لسه أقل من تاريخ الأرض كله (٤٦٠٠ مليون سنة).';
      else note1.textContent = ar(my) + ' مليون سنة، وده يقرب من تاريخ الأرض كله (٤٦٠٠ مليون سنة).';
    }
    in1.addEventListener('input', paint1);
    paint1();
    box.appendChild(c1);

    /* --------------------- ٢) شريط تاريخ الأرض والحقب --------------------- */
    var c2 = h('div', 'card');
    c2.appendChild(h('h3', null, 'شريط تاريخ الأرض'));
    c2.appendChild(h('p', 'sub',
      'الشريط ده طوله تاريخ الأرض كله: ٤٦٠٠ مليون سنة. الجزء الغامق في آخره هو دهر الحياة الظاهرة. دوس على أي حقبة تشوف تفاصيلها.'));

    var stackA = h('div', 'stack');
    var segPre = h('i'); segPre.style.width = ((EARTH - PHAN) / EARTH * 100) + '%'; segPre.style.background = '#ded4bb';
    var segPhan = h('i'); segPhan.style.width = (PHAN / EARTH * 100) + '%'; segPhan.style.background = '#a5761f';
    stackA.appendChild(segPre); stackA.appendChild(segPhan);
    c2.appendChild(stackA);
    var endsA = h('div', 'ends');
    endsA.appendChild(h('span', null, 'منذ ٤٦٠٠ مليون سنة'));
    endsA.appendChild(h('span', null, 'الآن'));
    c2.appendChild(endsA);

    var read2 = h('div', 'read');
    var kv2a = h('div', 'kv'); var v2a = h('b', null, '٤٦٠٠'); kv2a.appendChild(v2a); kv2a.appendChild(h('span', null, 'عمر الأرض (مليون سنة)'));
    var kv2b = h('div', 'kv'); var v2b = h('b', null, '٥٤١'); kv2b.appendChild(v2b); kv2b.appendChild(h('span', null, 'الحياة الظاهرة (مليون سنة)'));
    var kv2c = h('div', 'kv'); var v2c = h('b', null, '١٢٪'); kv2c.appendChild(v2c); kv2c.appendChild(h('span', null, 'نسبتها من عمر الأرض'));
    read2.appendChild(kv2a); read2.appendChild(kv2b); read2.appendChild(kv2c);
    c2.appendChild(read2);

    var zoomT = h('div', 'sub', 'وتكبير الجزء ده يبان فيه حقب الحياة الظاهرة التلاتة:');
    zoomT.style.marginTop = '14px';
    c2.appendChild(zoomT);

    var stackB = h('div', 'stack');
    var segs = [];
    ERAS.forEach(function (e) {
      var sp = h('i');
      sp.style.width = ((e.from - e.to) / PHAN * 100) + '%';
      sp.style.background = e.color;
      stackB.appendChild(sp);
      segs.push(sp);
    });
    c2.appendChild(stackB);
    var endsB = h('div', 'ends');
    endsB.appendChild(h('span', null, 'منذ ٥٤١ مليون سنة'));
    endsB.appendChild(h('span', null, 'الآن'));
    c2.appendChild(endsB);

    var legend = h('div', 'legend');
    var lgRows = [];
    var note2 = h('div', 'note');
    ERAS.forEach(function (e) {
      var row = h('div', 'lg');
      var dot = h('i'); dot.style.background = e.color;
      var nm = h('b', null, e.name);
      var sp = h('span', null, 'من ' + ar(e.from) + ' إلى ' + ar(e.to) + ' مليون سنة · ' + ar(Math.round((e.from - e.to) / PHAN * 100)) + '٪');
      row.appendChild(dot); row.appendChild(nm); row.appendChild(sp);
      row.addEventListener('click', function () {
        lgRows.forEach(function (r) { r.className = 'lg'; });
        row.className = 'lg on';
        note2.textContent = e.note + ' طول الحقبة ' + ar(e.from - e.to) + ' مليون سنة، يعني ' +
          ar(Math.round((e.from - e.to) / PHAN * 100)) + '٪ من دهر الحياة الظاهرة.';
      });
      lgRows.push(row);
      legend.appendChild(row);
    });
    c2.appendChild(legend);
    note2.textContent = 'دوس على أي حقبة في القايمة تشوف مدتها ونسبتها من دهر الحياة الظاهرة.';
    c2.appendChild(note2);
    c2.appendChild(h('div', 'hint',
      'دهر الحياة الظاهرة كله ٥٤١ مليون سنة بس، يعني نحو ١٢٪ من تاريخ الأرض (ص٩٦، ص١٠١). والنسب هنا مقرّبة.'));
    box.appendChild(c2);

    /* -------------------------- ٣) عمر النصف -------------------------- */
    var c3 = h('div', 'card');
    c3.appendChild(h('h3', null, 'عمر النصف'));
    c3.appendChild(h('p', 'sub',
      'عينة فيها ١٠٠ ذرة من عنصر مشع، وعمر النصف بتاعها ١٠ سنين. كل ضغطة بتعدّي فترة عمر نصف واحدة.'));

    var atoms = h('div', 'decay');
    var atomEls = [];
    for (var a = 0; a < 100; a++) { var ae = h('i'); atomEls.push(ae); atoms.appendChild(ae); }
    c3.appendChild(atoms);

    var read3 = h('div', 'read');
    var kv3a = h('div', 'kv'); var v3a = h('b', null, ''); kv3a.appendChild(v3a); kv3a.appendChild(h('span', null, 'المتبقي من ١٠٠'));
    var kv3b = h('div', 'kv'); var v3b = h('b', null, ''); kv3b.appendChild(v3b); kv3b.appendChild(h('span', null, 'النسبة المتبقية'));
    var kv3c = h('div', 'kv'); var v3c = h('b', null, ''); kv3c.appendChild(v3c); kv3c.appendChild(h('span', null, 'العمر بالسنة'));
    read3.appendChild(kv3a); read3.appendChild(kv3b); read3.appendChild(kv3c);
    c3.appendChild(read3);

    var row3 = h('div', 'row');
    var bHalf = h('button', 'btn', 'فترة عمر نصف');
    var bReset3 = h('button', 'btn ghost', 'من الأول');
    bHalf.type = 'button'; bReset3.type = 'button';
    row3.appendChild(bHalf); row3.appendChild(bReset3);
    c3.appendChild(row3);

    var note3 = h('div', 'note');
    c3.appendChild(note3);
    c3.appendChild(h('div', 'hint',
      'عمر النصف = الزمن اللي بيتحلل فيه نصف الكمية المشعة. فكل فترة بتقلل المتبقي للنص (ص١٠٠). المربعات الملوّنة بتقرّب العدد لأقرب رقم صحيح.'));

    var halfN = 0;
    function paint3() {
      var rem = 100 / Math.pow(2, halfN);
      var remRound = Math.round(rem * 100) / 100;
      var shown = Math.round(rem);
      atomEls.forEach(function (el, i) { el.className = i < shown ? '' : 'gone'; });
      v3a.textContent = arDec(remRound) + ' من ١٠٠';
      v3b.textContent = arDec(remRound) + '٪';
      v3c.textContent = ar(halfN * 10) + ' سنة';
      if (halfN === 0) note3.textContent = 'البداية: ١٠٠ ذرة كلها مشعة، والعمر صفر. دوس «فترة عمر نصف».';
      else if (halfN <= 2) note3.textContent = 'بعد ' + ar(halfN) + ' فترة عمر نصف، فاضل ' + arDec(remRound) + ' من ١٠٠، والعمر ' + ar(halfN * 10) + ' سنة.';
      else note3.textContent = 'بعد ' + ar(halfN) + ' فترات، فاضل ' + arDec(remRound) + ' من ١٠٠ بس، والعمر ' + ar(halfN * 10) + ' سنة. لاحظ إن العدد بيقرب من الصفر وما بيوصلوش بسرعة.';
    }
    bHalf.addEventListener('click', function () { if (halfN < 6) halfN++; paint3(); });
    bReset3.addEventListener('click', function () { halfN = 0; paint3(); });
    paint3();
    box.appendChild(c3);

    /* --------------------- ٤) طبقات وحفريات مرشدة --------------------- */
    var c4 = h('div', 'card');
    c4.appendChild(h('h3', null, 'طبقات وحفريات'));
    c4.appendChild(h('p', 'sub',
      'دوس على طبقتين وشوف مين الأقدم، وإزاي الحفرية المرشدة بتربط طبقتين متباعدتين.'));
    var layersWrap = h('div', 'layers');
    var LAY = [
      { n: 4, color: '#b9986a', fossil: 'X' },
      { n: 3, color: '#a8804f', fossil: null },
      { n: 2, color: '#8c6239', fossil: 'X' },
      { n: 1, color: '#6f4a26', fossil: null }
    ];
    var layEls = [];
    LAY.forEach(function (L) {
      var el = h('div', 'layer');
      el.style.background = L.color;
      el.appendChild(h('b', null, 'الطبقة (' + ar(L.n) + ')'));
      if (L.fossil) el.appendChild(h('em', null, 'حفرية مرشدة (' + L.fossil + ')'));
      el.addEventListener('click', function () { pickLayer(L.n); });
      layEls.push({ n: L.n, el: el });
      layersWrap.appendChild(el);
    });
    c4.appendChild(layersWrap);
    var note4 = h('div', 'note', 'اختار طبقتين.');
    c4.appendChild(note4);
    c4.appendChild(h('div', 'hint',
      'قانون التعاقب الطبقي (ص٩٩): في تتابع ما اتعرضش لتشوه، الطبقات الأقدم تحت والأحدث فوق. والحفرية المرشدة بتخلي الطبقتين اللي فيها نفس الحفرية ليهم نفس العمر النسبي.'));

    var picked = [];
    function pickLayer(n) {
      var idx = picked.indexOf(n);
      if (idx >= 0) { picked.splice(idx, 1); }
      else { picked.push(n); if (picked.length > 2) picked.shift(); }
      layEls.forEach(function (o) { o.el.className = picked.indexOf(o.n) >= 0 ? 'layer sel' : 'layer'; });
      if (picked.length < 2) { note4.textContent = 'اختار طبقة كمان عشان نقارن.'; return; }
      var a1 = picked[0], a2 = picked[1];
      var f1 = (LAY.filter(function (x) { return x.n === a1; })[0] || {}).fossil;
      var f2 = (LAY.filter(function (x) { return x.n === a2; })[0] || {}).fossil;
      if (f1 && f2 && f1 === f2) {
        note4.textContent = 'الطبقة (' + ar(a1) + ') والطبقة (' + ar(a2) + ') فيهم نفس الحفرية المرشدة (' + f1 + ')، يبقى ليهم نفس العمر النسبي حتى لو بعيدين عن بعض (ص٩٩).';
      } else {
        var older = Math.min(a1, a2), newer = Math.max(a1, a2);
        note4.textContent = 'الطبقة (' + ar(older) + ') أقدم من الطبقة (' + ar(newer) + ')، لأنها تحتها في تتابع ما اتعرضش لتشوه (قانون التعاقب الطبقي، ص٩٩).';
      }
    }
    box.appendChild(c4);

    /* --------------------------- ٥) أشكال الدرس --------------------------- */
    var FIGS = [
      ['science-3-1-01.jpg', 'هيكل عظمي متحجر داخل الصخر', '٩٦'],
      ['science-3-1-02.jpg', 'شكل (١): حفريات في صخور', '٩٦'],
      ['science-3-1-03.jpg', 'شكل (٢): طبقات الصخور الرسوبية', '٩٦'],
      ['science-3-1-04.jpg', 'شكل (٣): مراحل تاريخ الأرض على مقياس الزمن', '٩٧'],
      ['science-3-1-05.jpg', 'شكل (٤): تمثيل مقياس الزمن الجيولوجي', '٩٧'],
      ['science-3-1-06.jpg', 'نشاط: اربط كل حدث بالدهر أو الحقبة', '٩٧'],
      ['science-3-1-08.jpg', 'شكل (٦): حفرية ثلاثية الفصوص', '٩٨'],
      ['science-3-1-07.jpg', 'شكل (٥): قانون التعاقب الطبقي', '٩٩'],
      ['science-3-1-09.jpg', 'الحفريات المرشدة (X) و(Y) في طبقتين متباعدتين', '٩٩'],
      ['science-3-1-11.jpg', 'جدول مقارنة: العمر النسبي والعمر المطلق', '٩٩']
    ];
    var c5 = h('div', 'card');
    c5.appendChild(h('h3', null, 'أشكال الدرس'));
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
      cap.appendChild(h('span', 'pg', 'ص ' + f[2]));
      fig.appendChild(cap);
      figs.appendChild(fig);
    });
    c5.appendChild(figs);
    box.appendChild(c5);

    /* ---------------------- ٥ب) الدليل والاستنتاج ---------------------- */
    var cEv = h('div', 'card');
    var hEv = h('h3', null, 'الدليل والاستنتاج');
    var pgEv = h('span', 'pg', 'ص ٩٨');
    hEv.appendChild(document.createTextNode(' '));
    hEv.appendChild(pgEv);
    cEv.appendChild(hEv);
    cEv.appendChild(h('p', 'sub',
      'قدامك دليل من صخور مصر والعالم. اختار الاستنتاج اللي الدليل بيوصّلك ليه فعلًا.'));
    var evWrap = h('div');
    cEv.appendChild(evWrap);
    box.appendChild(cEv);

    var evi = 0, evSolved = false, evDone = 0;
    function renderEv() {
      evWrap.innerHTML = '';
      var e = EV[evi];
      evSolved = false;
      evWrap.appendChild(h('div', 'q', ar(evi + 1) + ') ' + e.text));
      var fb = h('div', 'fb');
      e.opts.forEach(function (o, idx) {
        var b = h('button', 'opt', o);
        b.type = 'button';
        b.addEventListener('click', function () {
          if (evSolved) return;
          if (idx === e.ans) {
            evSolved = true;
            b.className = 'opt ok';
            fb.className = 'fb ok show';
            fb.textContent = 'صح. ' + e.why;
            evDone = Math.max(evDone, evi + 1);
            progEv.textContent = 'حلّيت ' + ar(evDone) + ' من ' + ar(EV.length);
          } else {
            b.className = 'opt bad';
            b.disabled = true;
            fb.className = 'fb bad show';
            fb.textContent = 'مش الاستنتاج الصح. اسأل نفسك: الدليل ده بيثبت إيه بالظبط؟';
          }
        });
        evWrap.appendChild(b);
      });
      evWrap.appendChild(fb);
      var nav = h('div', 'exnav');
      var nb = h('button', 'btn', evi === EV.length - 1 ? 'إعادة من الأول' : 'الدليل اللي بعده');
      nb.type = 'button';
      nb.addEventListener('click', function () {
        evi = evi === EV.length - 1 ? 0 : evi + 1;
        renderEv();
      });
      var progEv = h('div', 'prog', 'حلّيت ' + ar(evDone) + ' من ' + ar(EV.length));
      nav.appendChild(nb); nav.appendChild(progEv);
      evWrap.appendChild(nav);
    }
    renderEv();

    /* ----------------------------- ٦) التمارين ----------------------------- */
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
            fb.textContent = 'مش الإجابة. جرّب الشريط الزمني فوق وشوف الترتيب، وبعدها اختار.';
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
      'المصدر: كتاب العلوم — الثالث الإعدادي — الترم الأول — درس الأزمنة الجيولوجية (السجل الصخري، وحدات الزمن، العمر النسبي والمطلق، عمر النصف).'));
    root.appendChild(box);
  }

  NS.labs['lab-geotime'] = {
    id: 'lab-geotime',
    title: 'معمل الأزمنة الجيولوجية',
    unit: 'الوحدة الرابعة — تاريخ كوكب الأرض',
    mount: mount
  };

  function auto() {
    var nodes = document.querySelectorAll('[data-science-lab="lab-geotime"]');
    for (var i = 0; i < nodes.length; i++) mount(nodes[i]);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto);
  else auto();
})();
