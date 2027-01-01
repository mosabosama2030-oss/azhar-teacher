/* =====================================================================
   widget-science-3-1 — ودجت داخل شاشة الدرس (نسخة الخطوات المتسلسلة)
   الدرس: science:3:1 «الأزمنة الجيولوجية» (الوحدة الرابعة — ص٩٥–١٠٩)
   الفكرة الأساسية: الحفرية إيه، وفين بتتحفظ، وأنواعها، وإزاي بنقرأ منها الزمن.
   كل خطوة ليها كابشن نصي ثابت (cap) — سكربت الصوت بيتبني على نفس الكابشن.
   الاستخدام: <div data-science-widget="widget-science-3-1"></div>
   المصدر: كتاب العلوم — الثالث الإعدادي — الترم الأول — ص٩٦–١٠١
   ===================================================================== */
(function () {
  'use strict';
  var NS = (window.AzharScience = window.AzharScience || { labs: {}, widgets: {} });
  if (!NS.widgets) NS.widgets = {};
  var ID = 'widget-science-3-1';
  var FIG = 'assets/figures/science/';

  function h(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }

  var CSS = [
    '.azw-31{font-family:"Segoe UI",Tahoma,"Noto Naskh Arabic",serif;direction:rtl;color:#12211b;background:#fff;',
    'border:1px solid #e6e1d3;border-radius:20px;padding:16px;}',
    '.azw-31 *{box-sizing:border-box;}',
    '.azw-31 .hd{display:flex;align-items:center;gap:8px;margin-bottom:4px;flex-wrap:wrap;}',
    '.azw-31 .tag{background:#f7f4ec;border:1px solid #e6e1d3;color:#0c3a2d;font-size:11px;padding:3px 9px;border-radius:999px;}',
    '.azw-31 .ttl{font-weight:700;font-size:15px;color:#0c3a2d;}',
    '.azw-31 .sb{font-size:12px;color:#6c7c74;margin:2px 0 12px;line-height:1.7;}',
    '.azw-31 .dots{display:flex;gap:5px;flex-wrap:wrap;margin:0 0 12px;}',
    '.azw-31 .dot{flex:1 1 14px;height:6px;border-radius:999px;background:#eae4d6;}',
    '.azw-31 .dot.done{background:#9ecfb6;}',
    '.azw-31 .dot.now{background:#0c3a2d;}',
    '.azw-31 .chips{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px;}',
    '.azw-31 .chip{font:inherit;font-size:11.5px;border:1px solid #e6e1d3;background:#fbf9f3;color:#0c3a2d;',
    'border-radius:999px;padding:4px 10px;cursor:pointer;line-height:1.4;}',
    '.azw-31 .chip.on{background:#0c3a2d;border-color:#0c3a2d;color:#fff;}',
    '.azw-31 .panel{border:1px solid #e6e1d3;border-radius:14px;overflow:hidden;background:#fcfbf7;}',
    '.azw-31 .fig{width:100%;max-height:230px;object-fit:contain;background:#f2efe6;display:block;}',
    '.azw-31 .body{padding:12px 13px 14px;}',
    '.azw-31 .st{font-weight:700;font-size:14px;color:#0c3a2d;margin-bottom:6px;line-height:1.6;}',
    '.azw-31 .pg{font-size:11px;color:#8a8574;font-weight:400;}',
    '.azw-31 .cap{font-size:12.5px;line-height:1.95;color:#26352d;background:#f7f4ec;border:1px solid #e6e1d3;',
    'border-radius:12px;padding:10px 12px;margin-top:8px;}',
    '.azw-31 .cap b{color:#0c3a2d;}',
    '.azw-31 .note{font-size:12px;line-height:1.85;color:#5a4a1e;background:#fdf6e3;border:1px solid #e6d29a;',
    'border-radius:12px;padding:9px 11px;margin-top:8px;}',
    '.azw-31 .nav{display:flex;gap:8px;margin-top:12px;flex-wrap:wrap;}',
    '.azw-31 .btn{font:inherit;font-size:13px;border-radius:12px;padding:9px 16px;cursor:pointer;border:1px solid #0c3a2d;',
    'background:#0c3a2d;color:#fff;line-height:1.4;}',
    '.azw-31 .btn.ghost{background:#fff;color:#0c3a2d;}',
    '.azw-31 .btn[disabled]{background:#cfd8d3;border-color:#cfd8d3;cursor:not-allowed;}',
    '.azw-31 .src{font-size:11px;color:#6c7c74;margin-top:10px;}'
  ].join('');

  /* كل خطوة: chip (اختيار سريع) + st (عنوان الخطوة) + cap (الكابشن الثابت) */
  var STEPS = [
    { chip: 'السجل الصخري', st: 'السجل الصخري: بنقرا منه تاريخ الأرض', page: 'ص ٩٦', fig: 'science-3-1-03.jpg',
      cap: 'السجل الصخري هو كل طبقات الصخور وتكويناتها في القشرة الأرضية، وهو اللي بنقرا منه تاريخ الأرض.',
      note: 'الطبقة اللي تحت اتحطت الأول، واللي فوق اتحطت بعدها.' },
    { chip: 'وحدات الزمن', st: 'وحدات الزمن من الأكبر للأصغر', page: 'ص ٩٦', fig: 'science-3-1-05.jpg',
      cap: 'وحدات مقياس الزمن الجيولوجي من الأكبر للأصغر: دهور، ثم حقب، ثم عصور، ثم أزمنة.',
      note: 'ودهر الحياة الظاهرة مقسوم لتلات حقب: القديمة، فالمتوسطة، فالحديثة.' },
    { chip: 'دهر الأركي', st: 'أقدم الدهور: الأركي', page: 'ص ٩٧', fig: 'science-3-1-04.jpg',
      cap: 'أقدم الدهور هو دهر الأركي، واللي بيميزه إن الأرض اتكوّنت فيه وكان فيه نشاط بركاني شديد، وما كانتش فيه حياة.',
      note: 'يعني قبل أي كائن حي، الأرض كانت نار وصخور بس.' },
    { chip: 'خط الزمن', st: 'تاريخ الأرض على خط ٤ سم', page: 'ص ٩٧', fig: 'science-3-1-06.jpg',
      cap: 'لو رسمنا تاريخ الأرض على خط طوله ٤ سم بمقياس ١ سم = ٥٠٠ مليون سنة، يبقى الخط بيمثل تاريخ الأرض كله، يعني نحو ٤٫٦ مليار سنة.',
      note: 'التشبيه ده بيوريك قد إيه عمر الإنسان قصير جنب عمر الأرض.' },
    { chip: 'أنواع الصخور', st: 'أنواع الصخور التلاتة', page: 'ص ٩٨', fig: 'science-3-1-02.jpg',
      cap: 'الصخور أنواع: النارية زي الجرانيت وبتتكوّن من تبريد الصهارة، والرسوبية زي الحجر الجيري، والمتحولة اللي بتتكوّن بحرارة وضغط شديدين.',
      note: 'الحفريات بتتحفظ في الرسوبية بالأساس.' },
    { chip: 'أبو رواش', st: 'الطبقات بتحكي أحداث', page: 'ص ٩٨', fig: 'science-3-1-03.jpg',
      cap: 'وجود غطاء من البازلت فوق الحجر الجيري في أبو رواش بيدل على إن المنطقة كانت مغطاة بمياه البحر اللي تراجعت، وبعدها حصل نشاط بركاني.',
      note: 'ترتيب الطبقات نفسه هو الدليل، مش شكل الصخر بس.' },
    { chip: 'الهيمالايا', st: 'حفريات بحرية على قمة جبل', page: 'ص ٩٨', fig: 'science-3-1-07.jpg',
      cap: 'حفريات بحرية في قمم جبال الهيمالايا معناها إن المنطقة كانت قاع بحر، ونتيجة اصطدام صفائح تكتونية ارتفعت وبقت سلسلة جبلية.',
      note: 'فالحفرية بتحكي عن حركة الأرض، مش عن الكائن بس.' },
    { chip: 'الانقراض', st: 'اختفاء حفرية = انقراض', page: 'ص ٩٨', fig: 'science-3-1-08.jpg',
      cap: 'لو نوع من الحفريات موجود في طبقة معينة على مستوى العالم وبعدين اختفى تمامًا في الطبقات اللي فوقها، ده بيدل على انقراض الكائنات دي.',
      note: 'الاختفاء المفاجئ في السجل الصخري هو علامة الانقراض.' },
    { chip: 'نسبي ولا مطلق', st: 'العمر النسبي مقابل العمر المطلق', page: 'ص ٩٩', fig: 'science-3-1-09.jpg',
      cap: 'العمر النسبي بيحدد إذا كان الصخر أقدم ولا أحدث من غيره من غير ما يحدد عمره بالسنوات، وبيرتكز على قانون التعاقب الطبقي والحفريات المرشدة.',
      note: 'النسبي بيرتب، والمطلق بيدي رقم بالسنين.' },
    { chip: 'قانون التعاقب', st: 'قانون التعاقب الطبقي', page: 'ص ٩٩', fig: 'science-3-1-07.jpg',
      cap: 'قانون التعاقب الطبقي: في تتابع طبقي رسوبي ما اتعرضش لتشوه، الطبقات الأقدم بتبقى في الأسفل والأحدث في الأعلى.',
      note: 'لو الطبقات اتقلبت أو اتطوت، القانون مش بيتطبق على طول.' },
    { chip: 'الحفريات المرشدة', st: 'الحفريات المرشدة', page: 'ص ٩٩', fig: 'science-3-1-09.jpg',
      cap: 'الحفريات المرشدة هي حفريات في طبقات رسوبية لكائنات عاشت مدة زمنية قصيرة، وانتشرت جغرافيًا في مناطق واسعة، وبعدين انقرضت.',
      note: 'ولو نفس الحفرية المرشدة لقيناها في طبقتين متباعدتين، يبقى الطبقتين ليهم نفس العمر النسبي.' },
    { chip: 'العمر المطلق', st: 'العمر المطلق وعمر النصف', page: 'ص ١٠٠', fig: 'science-3-1-11.jpg',
      cap: 'العمر المطلق بيتحدد بالنشاط الإشعاعي لعناصر مشعة زي اليورانيوم ٢٣٨ والكربون ١٤، وعمر النصف هو الزمن اللي بيتحلل فيه نصف كمية العنصر المشع.',
      note: 'لو فضل في العينة ٥٠٪ من الكمية الأصلية، يبقى مرت فترة عمر نصف واحدة.' },
    { chip: 'عمر الأرض', st: 'دليل قِدَم الأرض', page: 'ص ١٠١', fig: 'science-3-1-11.jpg',
      cap: 'بلورات الزركون في منطقة جاك هيلز بأستراليا فيها يورانيوم بيتحلل لرصاص، وبعضها يوصل عمره لـ٤٫٤ مليار سنة، وعمر الأرض نحو ٤٫٦ مليار سنة.',
      note: 'الزركون صلب جدًا، وعشان كده بيفضل محتفظ بسجل عمره.' }
  ];

  var Q = {
    q: 'لو لقينا حفرية ديناصور في طبقة تحتية وحفرية ثديي في الطبقة اللي فوقها، إيه الأصح؟',
    opts: ['طبقة الديناصور أقدم من طبقة الثديي', 'طبقة الثديي أقدم من طبقة الديناصور', 'الطبقتان ليهم نفس العمر'],
    ans: 0,
    why: 'قانون التعاقب الطبقي: الأسفل أقدم والأعلى أحدث، فطبقة الديناصور أقدم (ص١٠٢).'
  };

  function mount(root) {
    if (!root) return;
    if (!document.getElementById('azw-31-css')) {
      var st = document.createElement('style'); st.id = 'azw-31-css'; st.textContent = CSS; document.head.appendChild(st);
    }
    root.innerHTML = '';
    var box = h('div', 'azw-31');

    var hd = h('div', 'hd');
    hd.appendChild(h('span', 'tag', 'خطوات متسلسلة'));
    hd.appendChild(h('span', 'ttl', 'السجل الحفري خطوة بخطوة'));
    box.appendChild(hd);
    box.appendChild(h('div', 'sb', 'امشي على الخطوات بالترتيب، وكل خطوة فيها شكل من الكتاب وكابشن بيشرحها.'));

    var dots = h('div', 'dots');
    var dotEls = [];
    STEPS.forEach(function () { var d = h('div', 'dot'); dotEls.push(d); dots.appendChild(d); });
    box.appendChild(dots);

    var chips = h('div', 'chips');
    var chipEls = [];
    STEPS.forEach(function (s, i) {
      var c = h('button', 'chip', s.chip);
      c.type = 'button';
      c.addEventListener('click', function () { go(i); });
      chipEls.push(c);
      chips.appendChild(c);
    });
    box.appendChild(chips);

    var panel = h('div', 'panel');
    box.appendChild(panel);

    var nav = h('div', 'nav');
    var prev = h('button', 'btn ghost', 'اللي قبله');
    var next = h('button', 'btn', 'الخطوة اللي بعدها');
    prev.type = 'button'; next.type = 'button';
    nav.appendChild(prev); nav.appendChild(next);
    box.appendChild(nav);
    box.appendChild(h('div', 'src', 'المصدر: كتاب العلوم — الثالث الإعدادي — الترم الأول — ص٩٦–١٠١.'));

    var cur = 0;
    function go(i) {
      cur = Math.max(0, Math.min(STEPS.length - 1, i));
      var s = STEPS[cur];
      panel.innerHTML = '';
      var img = document.createElement('img');
      img.className = 'fig';
      img.src = FIG + s.fig;
      img.alt = s.st;
      img.loading = 'lazy';
      panel.appendChild(img);

      var body = h('div', 'body');
      var t = h('div', 'st', s.st + ' ');
      t.appendChild(h('span', 'pg', '(' + s.page + ')'));
      body.appendChild(t);
      body.appendChild(h('div', 'cap', s.cap));
      if (s.note) body.appendChild(h('div', 'note', s.note));
      panel.appendChild(body);

      dotEls.forEach(function (d, k) { d.className = 'dot' + (k < cur ? ' done' : k === cur ? ' now' : ''); });
      chipEls.forEach(function (c, k) { c.className = 'chip' + (k === cur ? ' on' : ''); });
      prev.disabled = cur === 0;
      next.disabled = cur === STEPS.length - 1;
      next.textContent = cur === STEPS.length - 1 ? 'خلصت الخطوات' : 'الخطوة اللي بعدها';
    }
    prev.addEventListener('click', function () { go(cur - 1); });
    next.addEventListener('click', function () { go(cur + 1); });
    go(0);

    var qw = h('div', 'q');
    qw.style.marginTop = '14px';
    qw.style.borderTop = '1px dashed #e6e1d3';
    qw.style.paddingTop = '12px';
    var qt = h('div', 'st', Q.q);
    qw.appendChild(qt);
    var qf = h('div', 'note');
    qf.style.display = 'none';
    var done = false;
    Q.opts.forEach(function (o, k) {
      var b = h('button', 'chip', o);
      b.type = 'button';
      b.style.display = 'block';
      b.style.width = '100%';
      b.style.textAlign = 'right';
      b.style.marginBottom = '7px';
      b.style.fontSize = '13px';
      b.style.padding = '9px 11px';
      b.addEventListener('click', function () {
        if (done) return;
        if (k === Q.ans) { done = true; b.style.background = '#2f7d5d'; b.style.color = '#fff'; qf.style.display = 'block'; qf.textContent = 'صح. ' + Q.why; }
        else { b.disabled = true; qf.style.display = 'block'; qf.textContent = 'مش الإجابة. افتكر إن الأعمق هو الأقدم.'; }
      });
      qw.appendChild(b);
    });
    qw.appendChild(qf);
    box.appendChild(qw);

    root.appendChild(box);
  }

  NS.widgets[ID] = { id: ID, lesson: 'science:3:1', lessonTitle: 'الأزمنة الجيولوجية', title: 'الأزمنة الجيولوجية خطوة بخطوة', steps: STEPS.length, mount: mount };
  function auto() {
    var n = document.querySelectorAll('[data-science-widget="' + ID + '"]');
    for (var i = 0; i < n.length; i++) mount(n[i]);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto); else auto();
})();
