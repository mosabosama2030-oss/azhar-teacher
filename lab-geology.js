/* =====================================================================
   معمل العلوم التفاعلي — وحدة تاريخ كوكب الأرض
   ملف مستقل: لا يعتمد على أي مكتبة خارجية، ولا يلمس ملفات المحرك.
   الاستخدام عند الدمج:
     <script src="lab-geology.js"></script>
     <div data-science-lab="lab-geology"></div>
   أو: AzharScience.labs['lab-geology'].mount(el)
   المصدر: كتاب العلوم — الثالث الإعدادي — الترم الأول
     ص٨٦–٨٩  : الحفريات وأنواعها والسجل الحفري وأهميته
     ص٩٦–٩٧  : مقياس الزمن الجيولوجي (دهر ← حقب ← عصور ← أزمنة) وشكل (٣)
     ص٩٨     : المظاهر الجيولوجية والاستنتاج من الأدلة
   كل اسم أو رقم هنا منقول من نص الكتاب بالصفحة المذكورة.
   ===================================================================== */
(function () {
  'use strict';
  var NS = (window.AzharScience = window.AzharScience || { labs: {}, widgets: {} });
  if (!NS.labs) NS.labs = {};

  function h(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }

  var CSS = [
    '.azs-geo{font-family:"Segoe UI",Tahoma,"Noto Naskh Arabic",serif;direction:rtl;color:#12211b;}',
    '.azs-geo *{box-sizing:border-box;}',
    '.azs-geo .card{background:#fff;border:1px solid #e6e1d3;border-radius:20px;padding:16px;margin-bottom:14px;}',
    '.azs-geo h3{margin:0 0 6px;font-size:17px;color:#0c3a2d;}',
    '.azs-geo .sub{font-size:12.5px;color:#6c7c74;line-height:1.8;margin:0;}',
    '.azs-geo .tabs{display:flex;gap:8px;margin:14px 0 12px;flex-wrap:wrap;}',
    '.azs-geo .tab{border:1px solid #e6e1d3;background:#f7f4ec;color:#0c3a2d;border-radius:12px;padding:8px 12px;',
    'font-size:12.5px;font-family:inherit;cursor:pointer;}',
    '.azs-geo .tab.on{background:#0c3a2d;color:#fff;border-color:#0c3a2d;}',
    '.azs-geo .pane{display:none;}',
    '.azs-geo .pane.on{display:block;}',
    /* الطبقات */
    '.azs-geo .strata{display:flex;flex-direction:column;gap:6px;margin-top:6px;}',
    '.azs-geo .layer{border-radius:12px;padding:11px 13px;cursor:pointer;border:1px solid rgba(0,0,0,.06);',
    'display:flex;justify-content:space-between;align-items:center;gap:10px;transition:transform .12s,box-shadow .2s;}',
    '.azs-geo .layer:hover{transform:translateX(-3px);}',
    '.azs-geo .layer.sel{box-shadow:0 0 0 3px rgba(200,165,60,.55);}',
    '.azs-geo .layer b{font-size:13px;}',
    '.azs-geo .layer span{font-size:11px;opacity:.8;}',
    '.azs-geo .info{margin-top:12px;background:#f7f4ec;border:1px solid #e6e1d3;border-radius:14px;padding:12px 13px;',
    'font-size:12.5px;line-height:1.9;min-height:64px;}',
    '.azs-geo .info b{color:#0c3a2d;}',
    /* المقياس الزمني */
    '.azs-geo .scale{display:flex;flex-direction:column;gap:8px;margin-top:8px;}',
    '.azs-geo .era{border-radius:12px;padding:11px 13px;color:#fff;cursor:pointer;display:flex;justify-content:space-between;',
    'align-items:center;gap:10px;border:0;font-family:inherit;text-align:right;width:100%;}',
    '.azs-geo .era b{font-size:13.5px;}',
    '.azs-geo .era span{font-size:11px;opacity:.9;direction:ltr;}',
    '.azs-geo .era.sel{box-shadow:0 0 0 3px rgba(200,165,60,.6);}',
    '.azs-geo .stages{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:12px;}',
    '.azs-geo .stage{background:#f7f4ec;border:1px solid #e6e1d3;border-radius:12px;padding:9px 8px;font-size:11.5px;',
    'line-height:1.7;color:#26362f;cursor:pointer;}',
    '.azs-geo .stage.sel{border-color:#c8a53c;box-shadow:0 0 0 2px rgba(200,165,60,.35);}',
    '.azs-geo .stage b{display:block;color:#15523f;font-size:12px;margin-bottom:3px;}',
    /* الأدلة */
    '.azs-geo .ev{background:#f7f4ec;border:1px solid #e6e1d3;border-radius:14px;padding:11px 13px;margin-bottom:10px;}',
    '.azs-geo .ev p{margin:0 0 9px;font-size:13px;line-height:1.85;}',
    '.azs-geo .ev .num{display:inline-block;background:#0c3a2d;color:#efdca6;border-radius:8px;font-size:11px;',
    'padding:1px 7px;margin-inline-end:6px;}',
    '.azs-geo .opt{display:block;width:100%;text-align:right;border:1px solid #e6e1d3;background:#fff;border-radius:11px;',
    'padding:8px 11px;margin-bottom:6px;font-size:12.5px;font-family:inherit;cursor:pointer;color:#12211b;}',
    '.azs-geo .opt:hover{background:#fdfaf1;}',
    '.azs-geo .opt.ok{background:#2f7d5d;border-color:#2f7d5d;color:#fff;}',
    '.azs-geo .opt.bad{background:#fbe9e5;border-color:#b4452f;color:#b4452f;}',
    '.azs-geo .fb{display:none;font-size:12px;line-height:1.8;border-radius:10px;padding:9px 11px;margin-top:4px;}',
    '.azs-geo .fb.show{display:block;}',
    '.azs-geo .fb.ok{background:#eef7f2;border:1px solid #cbe7d9;color:#1d5b43;}',
    '.azs-geo .fb.bad{background:#fdf1ee;border:1px solid #f2d3cb;color:#8e3a28;}',
    '.azs-geo .src{font-size:11px;color:#6c7c74;margin-top:8px;line-height:1.7;}'
  ].join('');

  /* ------------------------------ بيانات الطبقات ------------------------------ */
  /* من الأعلى (الأحدث) إلى الأسفل (الأقدم) — قاعدة الكتاب ص٨٩: الطبقات الأعمق أقدم */
  var LAYERS = [
    { name: 'الطبقة السطحية', fossils: 'حفريات قليلة أو معدومة', color: 'linear-gradient(135deg,#e8d9b0,#dcc78d)', ink: '#5a4a1e',
      info: 'أحدث الطبقات، وأقربها إلى سطح الأرض. وجود حفريات فيها قليل أو معدوم.' },
    { name: 'طبقة الثدييات', fossils: 'حفريات ثدييات (مثل الماموث)', color: 'linear-gradient(135deg,#d9e7df,#bcd4c7)', ink: '#1d4a37',
      info: 'أحدث من الطبقات التي تحتها، وتحتوي حفريات كائنات أكثر تعقيدًا.' },
    { name: 'طبقة الزواحف', fossils: 'حفريات زواحف (مثل الديناصورات)', color: 'linear-gradient(135deg,#e3dcef,#c9bde0)', ink: '#3b2d5c',
      info: 'أقدم من طبقة الثدييات؛ حفريات الديناصورات توجد في طبقات محددة ثم تختفي في الطبقات الأعلى، وهذا دليل على انقراضها.' },
    { name: 'طبقة الفقاريات', fossils: 'حفريات أسماك (فقاريات)', color: 'linear-gradient(135deg,#d6e4f2,#b7cde6)', ink: '#1e3d5c',
      info: 'أقدم من طبقة الزواحف؛ الفقاريات ظهرت بعد اللافقاريات.' },
    { name: 'الطبقة العميقة', fossils: 'حفريات لافقاريات بحرية (أمونيت وثلاثيات الفصوص)', color: 'linear-gradient(135deg,#cfc6b6,#b3a894)', ink: '#3a3227',
      info: 'أعمق طبقة وأقدمها. وجود حفريات لافقاريات في طبقات أعمق من طبقات الفقاريات يدل على أن معظم اللافقاريات ظهرت قبل الفقاريات (الكتاب ص٨٩).' }
  ];

  /* ---------------------------- مقياس الزمن الجيولوجي ---------------------------- */
  /* من شكل (٣) ص٩٧ — حقب دهر الحياة الظاهرة */
  var ERAS = [
    { name: 'حقبة الحياة القديمة', range: '541 – 252 مليون سنة', color: 'linear-gradient(135deg,#2f7d5d,#1d5b43)',
      info: 'أول حقب دهر الحياة الظاهرة. ظهرت فيها أول أشكال الحياة البحرية وتنوعت، ومنها الأسماك واللافقاريات البحرية.' },
    { name: 'حقبة الحياة المتوسطة', range: '252 – 66 مليون سنة', color: 'linear-gradient(135deg,#1d6b52,#0c3a2d)',
      info: 'حقبة الديناصورات. انتهت بانقراض جماعي منذ نحو ٦٦ مليون سنة اختفى فيه ما يزيد على ٧٥٪ من أنواع الكائنات الحية، ومنها معظم أنواع الديناصورات (ص٩٠).' },
    { name: 'حقبة الحياة الحديثة', range: '66 مليون سنة – الآن', color: 'linear-gradient(135deg,#c8a53c,#a5831f)',
      info: 'الحقبة التي نعيش فيها؛ ظهرت فيها الثدييات وتنوعت، وظهر الإنسان.' }
  ];

  var STAGES = [
    { t: '١) نشاط بركاني شديد', d: 'تكوّن الأرض، ونشاط بركاني شديد، ولا توجد حياة.' },
    { t: '٢) تكون المحيطات', d: 'تكوّن المحيطات وظهور أول حياة بسيطة.' },
    { t: '٣) زيادة الأكسجين', d: 'زيادة غاز الأكسجين وظهور الكائنات متعددة الخلايا.' },
    { t: '٤) تنوع الحياة', d: 'تنوع الحياة وظهور النباتات والحيوانات المقدمة.' }
  ];

  /* ------------------------------ أدلة واستنتاج ------------------------------ */
  var EVIDENCE = [
    { text: 'جبال البحر الأحمر وجبل العوينات مكوّنة من صخور نارية (جرانيت) وصخور متحولة.',
      opts: ['هذه الجبال تعد من أقدم أجزاء القشرة الأرضية، وتكوّنت صخورها في أعماق الأرض.',
        'كانت المنطقة بحرًا قديمًا ثم ارتفعت.',
        'حدث انقراض جماعي مفاجئ في المنطقة.'],
      ans: 0,
      why: 'الجرانيت يتكوّن نتيجة تبرد الصهارة، والمتحولة تتكوّن بحرارة وضغط شديدين؛ وبذلك نستنتج أن هذه الصخور من أقدم ما على الأرض (ص٩٨).' },
    { text: 'وجود غطاء من البازلت يعلو الحجر الجيري في منطقة أبو رواش.',
      opts: ['المنطقة كانت أولًا بيئة بحرية، ثم حدث نشاط بركاني غطّى الصخور بالبازلت.',
        'المنطقة كانت صحراء دائمًا.',
        'البازلت تكوّن من ترسيب أملاح البحر.'],
      ans: 0,
      why: 'الحجر الجيري صخر رسوبي يتكوّن غالبًا في قاع بحري، ووجود البازلت فوقه يدل على نشاط بركاني لاحق (ص٩٨).' },
    { text: 'وجود حفريات بحرية في قمم جبال الهيمالايا.',
      opts: ['الجبال كانت قاع بحر قديم، ثم ارتفعت نتيجة تصادم الصفائح التكتونية.',
        'الكائنات البحرية كانت تعيش على قمم الجبال.',
        'الحفريات وصلت إلى القمم بالرياح.'],
      ans: 0,
      why: 'الحفريات البحرية لا تتكون إلا في قاع البحر؛ ووجودها في القمم يدل على أن المنطقة كانت بحرًا ثم ارتفعت بصعود الجبال (ص٩٨).' },
    { text: 'وجود حفريات كائنات منقرضة (مثل الديناصورات) في طبقة صخرية محددة، ثم اختفاؤها تمامًا في الطبقات التي تعلوها.',
      opts: ['انقراض جماعي مفاجئ بسبب كارثة مثل سقوط نيزك أو تغيرات مناخية كبيرة.',
        'الكائنات هاجرت إلى طبقة أعلى.',
        'الحفريات لم تتكون أصلًا في الطبقات العليا.'],
      ans: 0,
      why: 'اختفاء الحفريات من طبقة إلى التي فوقها يدل على انقراض هذه الكائنات، والانقراض الجماعي حدث منذ نحو ٦٦ مليون سنة (ص٩٠ و٩٨).' }
  ];

  function mount(root) {
    if (!root) return;
    if (!document.getElementById('azs-geo-css')) {
      var st = document.createElement('style');
      st.id = 'azs-geo-css';
      st.textContent = CSS;
      document.head.appendChild(st);
    }
    root.innerHTML = '';

    var box = h('div', 'azs-geo');
    var card = h('div', 'card');
    card.appendChild(h('h3', null, 'معمل تاريخ كوكب الأرض'));
    card.appendChild(h('p', 'sub',
      'اقرأ السجل الحفري طبقة طبقة، وتنقّل في مقياس الزمن الجيولوجي، واستنتج من الدليل الصخري. كل الأسماء والأرقام من كتاب العلوم بالصفحة.'));

    var tabs = h('div', 'tabs');
    var panes = [];
    var tabDefs = [['السجل الحفري', 'strata'], ['مقياس الزمن الجيولوجي', 'scale'], ['الدليل والاستنتاج', 'evid']];
    var tabBtns = [];

    tabDefs.forEach(function (t, i) {
      var b = h('button', 'tab' + (i === 0 ? ' on' : ''), t[0]);
      b.type = 'button';
      b.addEventListener('click', function () {
        tabBtns.forEach(function (x) { x.className = 'tab'; });
        b.className = 'tab on';
        panes.forEach(function (p) { p.className = 'pane'; });
        panes[i].className = 'pane on';
      });
      tabBtns.push(b);
      tabs.appendChild(b);
    });
    card.appendChild(tabs);

    /* --------------------------- تبويب ١: الطبقات --------------------------- */
    var p1 = h('div', 'pane on');
    var strata = h('div', 'strata');
    var info1 = h('div', 'info', 'اضغط على أي طبقة لتعرف ماذا نجد فيها وهل هي أقدم أم أحدث.');
    var layerEls = [];
    LAYERS.forEach(function (L, i) {
      var el = h('div', 'layer');
      el.style.background = L.color;
      el.style.color = L.ink;
      el.appendChild(h('b', null, L.name));
      el.appendChild(h('span', null, L.fossils));
      el.addEventListener('click', function () {
        layerEls.forEach(function (x) { x.className = 'layer'; });
        el.className = 'layer sel';
        var order = i === 0 ? 'أحدث طبقة' : (i === LAYERS.length - 1 ? 'أقدم طبقة (الأعمق)' : 'طبقة وسطى');
        info1.innerHTML = '';
        info1.appendChild(h('b', null, L.name + ' — ' + order + '. '));
        info1.appendChild(document.createTextNode(L.info));
      });
      layerEls.push(el);
      strata.appendChild(el);
    });
    p1.appendChild(strata);
    p1.appendChild(info1);
    p1.appendChild(h('div', 'src',
      'القاعدة: في التتابع الصخري الطبقات الأعمق أقدم، والطبقات السطحية أحدث (ص٨٩). وجود حفريات لافقاريات في طبقات أعمق من حفريات الفقاريات يدل على أن معظم اللافقاريات ظهرت قبل الفقاريات.'));
    panes.push(p1);

    /* ------------------------ تبويب ٢: مقياس الزمن ------------------------ */
    var p2 = h('div', 'pane');
    var scale = h('div', 'scale');
    var info2 = h('div', 'info', 'دهر الحياة الظاهرة يُقسم إلى ثلاث حقب — اضغط على حقبة.');
    var eraEls = [];
    ERAS.forEach(function (E) {
      var b = h('button', 'era');
      b.type = 'button';
      b.style.background = E.color;
      b.appendChild(h('b', null, E.name));
      b.appendChild(h('span', null, E.range));
      b.addEventListener('click', function () {
        eraEls.forEach(function (x) { x.className = 'era'; });
        b.className = 'era sel';
        info2.textContent = E.name + ' (' + E.range + '): ' + E.info;
      });
      eraEls.push(b);
      scale.appendChild(b);
    });
    p2.appendChild(scale);

    p2.appendChild(h('div', 'src', 'مراحل تطور الحياة على الأرض (شكل ٣، ص٩٧) — اضغط على مرحلة:'));
    var stages = h('div', 'stages');
    STAGES.forEach(function (S) {
      var d = h('div', 'stage');
      d.appendChild(h('b', null, S.t));
      d.appendChild(document.createTextNode(S.d));
      d.addEventListener('click', function () {
        var all = stages.querySelectorAll('.stage');
        for (var i = 0; i < all.length; i++) all[i].className = 'stage';
        d.className = 'stage sel';
        info2.textContent = S.t + ': ' + S.d;
      });
      stages.appendChild(d);
    });
    p2.appendChild(stages);
    p2.appendChild(h('div', 'src',
      'عمر الأرض نحو ٤٫٦ مليار سنة، ومقياس الزمن الجيولوجي وحداته من الأكبر إلى الأصغر: دهر ← حقب ← عصور ← أزمنة (ص٩٦–٩٧).'));
    panes.push(p2);

    /* ----------------------- تبويب ٣: الدليل والاستنتاج ----------------------- */
    var p3 = h('div', 'pane');
    p3.appendChild(h('div', 'src', 'لكل دليل اختر الاستنتاج الصحيح — التصحيح فوري مع السبب:'));
    var evWrap = h('div');
    EVIDENCE.forEach(function (E, i) {
      var box2 = h('div', 'ev');
      var p = h('p');
      p.appendChild(h('span', 'num', String(i + 1)));
      p.appendChild(document.createTextNode(E.text));
      box2.appendChild(p);
      var fb = h('div', 'fb');
      var done = false;
      E.opts.forEach(function (o, k) {
        var b = h('button', 'opt', o);
        b.type = 'button';
        b.addEventListener('click', function () {
          if (done) return;
          if (k === E.ans) {
            done = true;
            b.className = 'opt ok';
            fb.className = 'fb ok show';
            fb.textContent = 'صح. ' + E.why;
          } else {
            b.className = 'opt bad';
            b.disabled = true;
            fb.className = 'fb bad show';
            fb.textContent = 'مش الاستنتاج الصح. فكّر في نوع الصخر أو في مكان وجود الحفرية، وجرّب تاني.';
          }
        });
        box2.appendChild(b);
      });
      box2.appendChild(fb);
      evWrap.appendChild(box2);
    });
    p3.appendChild(evWrap);
    p3.appendChild(h('div', 'src',
      'المصدر: نشاط «حلّل واستنتج» — ص٩٨، مع ص٩٠ (الانقراض الجماعي منذ نحو ٦٦ مليون سنة).'));
    panes.push(p3);

    panes.forEach(function (p) { card.appendChild(p); });
    box.appendChild(card);
    root.appendChild(box);
  }

  NS.labs['lab-geology'] = {
    id: 'lab-geology',
    title: 'معمل تاريخ كوكب الأرض',
    unit: 'الوحدة الرابعة — تاريخ كوكب الأرض',
    mount: mount
  };

  function auto() {
    var nodes = document.querySelectorAll('[data-science-lab="lab-geology"]');
    for (var i = 0; i < nodes.length; i++) mount(nodes[i]);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto);
  else auto();
})();
