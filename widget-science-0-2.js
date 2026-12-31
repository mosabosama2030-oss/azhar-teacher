/* =====================================================================
   widget-science-0-2 — ودجت داخل شاشة الدرس
   الدرس: science:0:2 «التدخين ومخاطره» (الوحدة الأولى — ص٢٥–٣٤)
   الفكرة الأساسية: دخان التبغ ليس مادة واحدة، بل مواد كيميائية لكل منها ضرر.
   الاستخدام: <div data-science-widget="widget-science-0-2"></div>
   المصدر: كتاب العلوم — الثالث الإعدادي — الترم الأول — ص٢٦–٢٨
   ===================================================================== */
(function () {
  'use strict';
  var NS = (window.AzharScience = window.AzharScience || { labs: {}, widgets: {} });
  if (!NS.widgets) NS.widgets = {};
  var ID = 'widget-science-0-2';

  function h(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }

  var CSS = [
    '.azw-02{font-family:"Segoe UI",Tahoma,"Noto Naskh Arabic",serif;direction:rtl;color:#12211b;background:#fff;',
    'border:1px solid #e6e1d3;border-radius:20px;padding:16px;}',
    '.azw-02 *{box-sizing:border-box;}',
    '.azw-02 .hd{display:flex;align-items:center;gap:8px;margin-bottom:4px;flex-wrap:wrap;}',
    '.azw-02 .tag{background:#f7f4ec;border:1px solid #e6e1d3;color:#0c3a2d;font-size:11px;padding:3px 9px;border-radius:999px;}',
    '.azw-02 .ttl{font-weight:700;font-size:15px;color:#0c3a2d;}',
    '.azw-02 .sb{font-size:12px;color:#6c7c74;margin:2px 0 12px;line-height:1.7;}',
    '.azw-02 .chips{display:flex;flex-wrap:wrap;gap:8px;}',
    '.azw-02 .chip{flex:1 1 calc(50% - 8px);border:1px solid #e6e1d3;background:#f7f4ec;color:#0c3a2d;border-radius:12px;',
    'padding:10px 8px;font-size:13px;font-family:inherit;cursor:pointer;transition:background .2s,color .2s;}',
    '.azw-02 .chip:hover{background:#fff;}',
    '.azw-02 .chip.on{background:#0c3a2d;color:#fff;border-color:#0c3a2d;}',
    '.azw-02 .panel{margin-top:12px;background:#f7f4ec;border:1px solid #e6e1d3;border-radius:14px;padding:12px 13px;',
    'font-size:12.5px;line-height:1.95;min-height:86px;}',
    '.azw-02 .panel b{color:#0c3a2d;}',
    '.azw-02 .q{margin-top:14px;border-top:1px dashed #e6e1d3;padding-top:12px;}',
    '.azw-02 .qt{font-size:13.5px;font-weight:700;line-height:1.7;margin-bottom:9px;}',
    '.azw-02 .opt{display:block;width:100%;text-align:right;border:1px solid #e6e1d3;background:#f7f4ec;border-radius:12px;',
    'padding:9px 11px;margin-bottom:7px;font-size:13px;font-family:inherit;cursor:pointer;color:#12211b;}',
    '.azw-02 .opt:hover{background:#fff;}',
    '.azw-02 .opt.ok{background:#2f7d5d;border-color:#2f7d5d;color:#fff;}',
    '.azw-02 .opt.bad{background:#fbe9e5;border-color:#b4452f;color:#b4452f;}',
    '.azw-02 .qf{display:none;font-size:12.5px;line-height:1.8;border-radius:12px;padding:10px 12px;margin-top:4px;}',
    '.azw-02 .qf.show{display:block;}',
    '.azw-02 .qf.ok{background:#eef7f2;border:1px solid #cbe7d9;color:#1d5b43;}',
    '.azw-02 .qf.bad{background:#fdf1ee;border:1px solid #f2d3cb;color:#8e3a28;}',
    '.azw-02 .src{font-size:11px;color:#6c7c74;margin-top:8px;}'
  ].join('');

  var ITEMS = [
    { k: 'النيكوتين', v: 'مركب عضوي طبيعي قلوي يحتوي على الكربون والهيدروجين والنيتروجين. الحرارة المرتفعة تبخّره، فيمتصه الدم ويصل إلى المخ، وهو المادة التي تجعل التدخين عادة صعبة الترك (ص٢٧).' },
    { k: 'القطران', v: 'سائل لزج ينتج من احتراق المواد الكربوهيدراتية والبروتينية في أوراق التبغ. يترسب داخل الرئتين فيغيّر لونهما من الوردي إلى الداكن أو الأسود، ويزيد خطر سرطان الرئة (ص٢٧–٢٨).' },
    { k: 'أول أكسيد الكربون', v: 'غاز سام ينتج من الاحتراق غير التام للمواد الكربوهيدراتية والبروتينية، ويقلل قدرة الدم على إمداد الجسم بالأكسجين (ص٢٧).' },
    { k: 'العناصر المشعة', v: 'كميات قليلة من عناصر مشعة مثل البولونيوم-٢١٠، تتراكم في خلايا الرئة وتؤدي إلى تلف الحمض النووي DNA وزيادة خطر الأورام السرطانية (ص٢٧).' }
  ];

  var Q = {
    q: 'أي مادة في دخان التبغ تترسب في الرئتين وتغيّر لونهما إلى الأسود؟',
    opts: ['النيكوتين', 'القطران', 'بخار الماء'],
    ans: 1,
    why: 'القطران سائل لزج يترسب داخل أنسجة الرئة، فتتحول من اللون الوردي الطبيعي إلى الداكن أو الأسود (ص٢٨).'
  };

  function mount(root) {
    if (!root) return;
    if (!document.getElementById('azw-02-css')) {
      var st = document.createElement('style'); st.id = 'azw-02-css'; st.textContent = CSS; document.head.appendChild(st);
    }
    root.innerHTML = '';
    var box = h('div', 'azw-02');

    var hd = h('div', 'hd');
    hd.appendChild(h('span', 'tag', 'تفاعل سريع'));
    hd.appendChild(h('span', 'ttl', 'إيه اللي في دخان السيجارة؟'));
    box.appendChild(hd);
    box.appendChild(h('div', 'sb', 'اضغط على كل مادة وشوف هي إيه وضررها على الجسم.'));

    var chips = h('div', 'chips');
    var panel = h('div', 'panel', 'اضغط على أي مادة من مواد دخان التبغ.');
    var btns = [];
    ITEMS.forEach(function (it, i) {
      var b = h('button', 'chip' + (i === 0 ? ' on' : ''), it.k);
      b.type = 'button';
      b.addEventListener('click', function () {
        btns.forEach(function (x) { x.className = 'chip'; });
        b.className = 'chip on';
        panel.innerHTML = '';
        panel.appendChild(h('b', null, it.k + ': '));
        panel.appendChild(document.createTextNode(it.v));
      });
      btns.push(b);
      chips.appendChild(b);
    });
    box.appendChild(chips);
    box.appendChild(panel);
    box.appendChild(h('div', 'src', 'المصدر: كتاب العلوم — الثالث الإعدادي — الترم الأول — ص٢٦–٢٨.'));

    var qw = h('div', 'q');
    qw.appendChild(h('div', 'qt', Q.q));
    var qf = h('div', 'qf');
    var done = false;
    Q.opts.forEach(function (o, k) {
      var b = h('button', 'opt', o);
      b.type = 'button';
      b.addEventListener('click', function () {
        if (done) return;
        if (k === Q.ans) { done = true; b.className = 'opt ok'; qf.className = 'qf ok show'; qf.textContent = 'صح. ' + Q.why; }
        else { b.className = 'opt bad'; b.disabled = true; qf.className = 'qf bad show'; qf.textContent = 'مش الإجابة. ارجع لبطاقة المادة اللي بتتكلم عن الرئة.'; }
      });
      qw.appendChild(b);
    });
    qw.appendChild(qf);
    box.appendChild(qw);

    root.appendChild(box);
    panel.innerHTML = '';
    panel.appendChild(h('b', null, ITEMS[0].k + ': '));
    panel.appendChild(document.createTextNode(ITEMS[0].v));
  }

  NS.widgets[ID] = { id: ID, lesson: 'science:0:2', lessonTitle: 'التدخين ومخاطره', title: 'إيه اللي في دخان السيجارة؟', mount: mount };
  function auto() {
    var n = document.querySelectorAll('[data-science-widget="' + ID + '"]');
    for (var i = 0; i < n.length; i++) mount(n[i]);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto); else auto();
})();
