/* =====================================================================
   widget-science-3-0 — ودجت داخل شاشة الدرس (نسخة الخطوات المتسلسلة)
   الدرس: science:3:0 «السجل الحفري» (الوحدة الرابعة — ص٨٥–٩٤)
   الفكرة الأساسية: الحفرية إيه، وفين بتتحفظ، وأنواعها، وإزاي بنقرأ منها الزمن.
   كل خطوة ليها كابشن نصي ثابت (cap) — سكربت الصوت بيتبني على نفس الكابشن.
   الاستخدام: <div data-science-widget="widget-science-3-0"></div>
   المصدر: كتاب العلوم — الثالث الإعدادي — الترم الأول — ص٨٦–٩٠
   ===================================================================== */
(function () {
  'use strict';
  var NS = (window.AzharScience = window.AzharScience || { labs: {}, widgets: {} });
  if (!NS.widgets) NS.widgets = {};
  var ID = 'widget-science-3-0';
  var FIG = 'assets/figures/science/';

  function h(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }

  var CSS = [
    '.azw-30{font-family:"Segoe UI",Tahoma,"Noto Naskh Arabic",serif;direction:rtl;color:#12211b;background:#fff;',
    'border:1px solid #e6e1d3;border-radius:20px;padding:16px;}',
    '.azw-30 *{box-sizing:border-box;}',
    '.azw-30 .hd{display:flex;align-items:center;gap:8px;margin-bottom:4px;flex-wrap:wrap;}',
    '.azw-30 .tag{background:#f7f4ec;border:1px solid #e6e1d3;color:#0c3a2d;font-size:11px;padding:3px 9px;border-radius:999px;}',
    '.azw-30 .ttl{font-weight:700;font-size:15px;color:#0c3a2d;}',
    '.azw-30 .sb{font-size:12px;color:#6c7c74;margin:2px 0 12px;line-height:1.7;}',
    '.azw-30 .dots{display:flex;gap:5px;flex-wrap:wrap;margin:0 0 12px;}',
    '.azw-30 .dot{flex:1 1 14px;height:6px;border-radius:999px;background:#eae4d6;}',
    '.azw-30 .dot.done{background:#9ecfb6;}',
    '.azw-30 .dot.now{background:#0c3a2d;}',
    '.azw-30 .chips{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px;}',
    '.azw-30 .chip{font:inherit;font-size:11.5px;border:1px solid #e6e1d3;background:#fbf9f3;color:#0c3a2d;',
    'border-radius:999px;padding:4px 10px;cursor:pointer;line-height:1.4;}',
    '.azw-30 .chip.on{background:#0c3a2d;border-color:#0c3a2d;color:#fff;}',
    '.azw-30 .panel{border:1px solid #e6e1d3;border-radius:14px;overflow:hidden;background:#fcfbf7;}',
    '.azw-30 .fig{width:100%;max-height:230px;object-fit:contain;background:#f2efe6;display:block;}',
    '.azw-30 .body{padding:12px 13px 14px;}',
    '.azw-30 .st{font-weight:700;font-size:14px;color:#0c3a2d;margin-bottom:6px;line-height:1.6;}',
    '.azw-30 .pg{font-size:11px;color:#8a8574;font-weight:400;}',
    '.azw-30 .cap{font-size:12.5px;line-height:1.95;color:#26352d;background:#f7f4ec;border:1px solid #e6e1d3;',
    'border-radius:12px;padding:10px 12px;margin-top:8px;}',
    '.azw-30 .cap b{color:#0c3a2d;}',
    '.azw-30 .note{font-size:12px;line-height:1.85;color:#5a4a1e;background:#fdf6e3;border:1px solid #e6d29a;',
    'border-radius:12px;padding:9px 11px;margin-top:8px;}',
    '.azw-30 .nav{display:flex;gap:8px;margin-top:12px;flex-wrap:wrap;}',
    '.azw-30 .btn{font:inherit;font-size:13px;border-radius:12px;padding:9px 16px;cursor:pointer;border:1px solid #0c3a2d;',
    'background:#0c3a2d;color:#fff;line-height:1.4;}',
    '.azw-30 .btn.ghost{background:#fff;color:#0c3a2d;}',
    '.azw-30 .btn[disabled]{background:#cfd8d3;border-color:#cfd8d3;cursor:not-allowed;}',
    '.azw-30 .src{font-size:11px;color:#6c7c74;margin-top:10px;}'
  ].join('');

  /* كل خطوة: chip (اختيار سريع) + st (عنوان الخطوة) + cap (الكابشن الثابت) */
  var STEPS = [
    { chip: 'الحفرية إيه', st: 'الحفرية: بقايا أو آثار', page: 'ص ٨٦', fig: 'science-3-0-01.jpg',
      cap: 'الحفريات بقايا أو آثار كائنات عاشت في عصور جيولوجية، واتحفظت بظروف بيئية خاصة بعد موتها.',
      note: 'الحفريات مش صور للكائن، دي بقايا جسمه أو آثار حركته.' },
    { chip: 'فين بتتحفظ', st: 'أوساط حفظ الحفريات', page: 'ص ٨٦', fig: 'science-3-0-02.jpg',
      cap: 'الحفريات غالبًا بتتكوّن في الرواسب، وكمان في الجليد الدائم والقار الطبيعي والكهرمان.',
      note: 'الرواسب: الطين والرمل والحجر الجيري.' },
    { chip: 'الكهرمان', st: 'الكهرمان مش بترول', page: 'ص ٨٦', fig: 'science-3-0-07.jpg',
      cap: 'الكهرمان مادة بتنتج عن تصلب الراتنج، والراتنج مادة لزجة بتفرزها بعض الأشجار.',
      note: 'وبيحفظ الكائن كامل، زي الحشرات اللي بتلاقيها جوّه.' },
    { chip: 'حفريات الجسم', st: 'حفريات جسم الكائن', page: 'ص ٨٦', fig: 'science-3-0-05.jpg',
      cap: 'حفريات جسم الكائن بتشمل العظام والأسنان والأصداف وجذوع الأشجار وأوراق النبات، أو الكائن كامل محفوظ.',
      note: 'جذوع الأشجار المتحجرة من أشهر أمثلتها في مصر.' },
    { chip: 'حفريات الأثر', st: 'حفريات الأثر بتدل على السلوك', page: 'ص ٨٧', fig: 'science-3-0-01.jpg',
      cap: 'حفريات الأثر هي آثار الأقدام أو المسارات أو الجحور أو الفضلات المتحجرة، وبتدل على سلوك الكائن.',
      note: 'الجسم بيدل على الشكل، والأثر بيدل على الحركة والغذاء.' },
    { chip: 'الطابع', st: 'الطابع: انطباع خارجي', page: 'ص ٨٧', fig: 'science-3-0-03.jpg',
      cap: 'الطابع هو انطباع الشكل الخارجي للكائن في الصخور.',
      note: 'زي أثر قوقعة مضغوطة في الطين.' },
    { chip: 'القالب', st: 'القالب: تجويف داخلي', page: 'ص ٨٧', fig: 'science-3-0-04.jpg',
      cap: 'القالب هو شكل التجويف الداخلي لهيكل الكائن، وبيتكوّن بملء التجويف بمحاليل معادن زي السيليكا أو الكالسيت.',
      note: 'الطابع انطباع بره، والقالب صبّة جوّه.' },
    { chip: 'التحجر', st: 'التحجر: المعادن تحل محل الأنسجة', page: 'ص ٨٧', fig: 'science-3-0-06.jpg',
      cap: 'التحجر بيحصل بعد دفن الكائن في الرواسب لملايين السنين، لما معادن زي السيليكا أو كربونات الكالسيوم تحل محل المواد العضوية في أنسجته.',
      note: 'يعني الشكل بيفضل، والمادة نفسها بتتغير.' },
    { chip: 'نموذج بالصلصال', st: 'جرّب بنفسك: صلصال وجبس', page: 'ص ٨٨', fig: 'science-3-0-06.jpg',
      cap: 'لما تضغط قوقعة في الصلصال، الانطباع اللي بتعمله يمثل الطابع، وقالب الجبس المصبوب في الفراغ يمثل القالب.',
      note: 'نفس فكرة الحفرية، بس بالأيد وفي دقايق.' },
    { chip: 'قانون التعاقب', st: 'الطبقات العميقة أقدم', page: 'ص ٨٩', fig: 'science-3-0-09.jpg',
      cap: 'الطبقات العميقة في التتابع الصخري أقدم من الطبقات السطحية، فالكائنات اللي حفرياتها في الطبقات الأعمق أقدم في الظهور.',
      note: 'وعلى كده اللافقاريات ظهرت قبل الفقاريات، لأنها في طبقات أعمق.' },
    { chip: 'الانقراض الجماعي', st: 'انقراض جماعي منذ ٦٦ مليون سنة', page: 'ص ٩٠', fig: 'science-3-0-10.jpg',
      cap: 'منذ نحو ٦٦ مليون سنة حصل انقراض جماعي، انقرض فيه أكثر من ٧٥٪ من أنواع الكائنات، ومنها معظم أنواع الديناصورات.',
      note: 'والفرضيات: نيازك، وتغير مناخي حاد، ونشاط بركاني هائل، وتغير مستوى البحار.' },
    { chip: 'الحفرية بتحكي مكان', st: 'الحفرية بتقولنا عن المكان', page: 'ص ٩٠', fig: 'science-3-0-12.jpg',
      cap: 'وجود هياكل حيتان بدائية في وادي الحيتان بالفيوم بيدل على إن المنطقة كانت مغطاة بمياه بحر قديم، والغابة المتحجرة في القاهرة بتدل على إنها كانت غابة رطبة.',
      note: 'يعني الحفرية بتحكي عن المناخ القديم كمان، مش عن الكائن بس.' }
  ];

  var Q = {
    q: 'وجود حفريات لافقاريات في طبقة أعمق من طبقة فيها حفريات فقاريات يدل على إيه؟',
    opts: ['اللافقاريات ظهرت قبل الفقاريات', 'الفقاريات ظهرت قبل اللافقاريات', 'الاثنان ظهرا في نفس الوقت'],
    ans: 0,
    why: 'الطبقات الأعمق أقدم، فوجود اللافقاريات في طبقة أعمق يدل على أن معظم اللافقاريات ظهرت قبل الفقاريات (ص٨٩).'
  };

  function mount(root) {
    if (!root) return;
    if (!document.getElementById('azw-30-css')) {
      var st = document.createElement('style'); st.id = 'azw-30-css'; st.textContent = CSS; document.head.appendChild(st);
    }
    root.innerHTML = '';
    var box = h('div', 'azw-30');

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
    box.appendChild(h('div', 'src', 'المصدر: كتاب العلوم — الثالث الإعدادي — الترم الأول — ص٨٦–٩٠.'));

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

  NS.widgets[ID] = { id: ID, lesson: 'science:3:0', lessonTitle: 'السجل الحفري', title: 'السجل الحفري خطوة بخطوة', steps: STEPS.length, mount: mount };
  function auto() {
    var n = document.querySelectorAll('[data-science-widget="' + ID + '"]');
    for (var i = 0; i < n.length; i++) mount(n[i]);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto); else auto();
})();
