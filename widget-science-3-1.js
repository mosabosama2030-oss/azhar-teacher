/* =====================================================================
   widget-science-3-1 — ودجت داخل شاشة الدرس
   الدرس: science:3:1 «الأزمنة الجيولوجية» (الوحدة الرابعة — ص٩٥–١٠٩)
   الفكرة الأساسية: دهر الحياة الظاهرة يُقسم إلى ثلاث حقب، ولكل حقبة
   مداها الزمني وأشكال الحياة التي ميّزتها.
   الاستخدام: <div data-science-widget="widget-science-3-1"></div>
   المصدر: كتاب العلوم — الثالث الإعدادي — الترم الأول — ص٩٦–٩٧ (شكل ٣)
   ===================================================================== */
(function () {
  'use strict';
  var NS = (window.AzharScience = window.AzharScience || { labs: {}, widgets: {} });
  if (!NS.widgets) NS.widgets = {};
  var ID = 'widget-science-3-1';

  function h(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }

  var CSS = [
    '.azw-31{font-family:"Segoe UI",Tahoma,"Noto Naskh Arabic",serif;direction:rtl;color:#12211b;background:#fff;',
    'border:1px solid #e6e1d3;border-radius:20px;padding:16px;}',
    '.azw-31 *{box-sizing:border-box;}',
    '.azw-31 .hd{display:flex;align-items:center;gap:8px;margin-bottom:4px;flex-wrap:wrap;}',
    '.azw-31 .tag{background:#f7f4ec;border:1px solid #e6e1d3;color:#0c3a2d;font-size:11px;padding:3px 9px;border-radius:999px;}',
    '.azw-31 .ttl{font-weight:700;font-size:15px;color:#0c3a2d;}',
    '.azw-31 .sb{font-size:12px;color:#6c7c74;margin:2px 0 12px;line-height:1.7;}',
    '.azw-31 .rail{display:flex;gap:6px;margin-bottom:12px;}',
    '.azw-31 .era{flex:1;border:0;border-radius:12px;padding:10px 8px;color:#fff;font-family:inherit;font-size:12px;',
    'cursor:pointer;opacity:.75;transition:opacity .2s,transform .2s;text-align:center;}',
    '.azw-31 .era.on{opacity:1;transform:translateY(-2px);box-shadow:0 0 0 3px rgba(200,165,60,.55);}',
    '.azw-31 .era b{display:block;font-size:12.5px;margin-bottom:3px;}',
    '.azw-31 .era span{font-size:10px;opacity:.9;direction:ltr;display:block;}',
    '.azw-31 .panel{background:#f7f4ec;border:1px solid #e6e1d3;border-radius:14px;padding:12px 13px;font-size:12.5px;line-height:1.95;min-height:86px;}',
    '.azw-31 .panel b{color:#0c3a2d;}',
    '.azw-31 .arrow{font-size:11px;color:#6c7c74;text-align:center;margin-top:6px;}',
    '.azw-31 .q{margin-top:14px;border-top:1px dashed #e6e1d3;padding-top:12px;}',
    '.azw-31 .qt{font-size:13.5px;font-weight:700;line-height:1.7;margin-bottom:9px;}',
    '.azw-31 .opt{display:block;width:100%;text-align:right;border:1px solid #e6e1d3;background:#f7f4ec;border-radius:12px;',
    'padding:9px 11px;margin-bottom:7px;font-size:13px;font-family:inherit;cursor:pointer;color:#12211b;}',
    '.azw-31 .opt:hover{background:#fff;}',
    '.azw-31 .opt.ok{background:#2f7d5d;border-color:#2f7d5d;color:#fff;}',
    '.azw-31 .opt.bad{background:#fbe9e5;border-color:#b4452f;color:#b4452f;}',
    '.azw-31 .qf{display:none;font-size:12.5px;line-height:1.8;border-radius:12px;padding:10px 12px;margin-top:4px;}',
    '.azw-31 .qf.show{display:block;}',
    '.azw-31 .qf.ok{background:#eef7f2;border:1px solid #cbe7d9;color:#1d5b43;}',
    '.azw-31 .qf.bad{background:#fdf1ee;border:1px solid #f2d3cb;color:#8e3a28;}',
    '.azw-31 .src{font-size:11px;color:#6c7c74;margin-top:8px;}'
  ].join('');

  var ERAS = [
    { n: 'حقبة الحياة القديمة', r: '541 – 252 مليون سنة', bg: 'linear-gradient(135deg,#2f7d5d,#1d5b43)',
      info: 'أقدم حقب دهر الحياة الظاهرة. ظهرت فيها أشكال الحياة البحرية وتنوعت، ومنها الأسماك واللافقاريات البحرية.' },
    { n: 'حقبة الحياة المتوسطة', r: '252 – 66 مليون سنة', bg: 'linear-gradient(135deg,#1d6b52,#0c3a2d)',
      info: 'حقبة الديناصورات. انتهت بانقراض جماعي منذ نحو ٦٦ مليون سنة، اختفى فيه أكثر من ٧٥٪ من أنواع الكائنات الحية، ومنها معظم أنواع الديناصورات.' },
    { n: 'حقبة الحياة الحديثة', r: '66 مليون سنة – الآن', bg: 'linear-gradient(135deg,#c8a53c,#a5831f)',
      info: 'الحقبة التي نعيش فيها: ظهرت فيها الثدييات وتنوعت، وظهر الإنسان.' }
  ];

  var Q = {
    q: 'حقبة الحياة المتوسطة انتهت بإيه؟',
    opts: ['انقراض جماعي منذ نحو ٦٦ مليون سنة', 'ظهور أول حياة بسيطة', 'تكوّن المحيطات'],
    ans: 0,
    why: 'انتهت حقبة الحياة المتوسطة بانقراض جماعي منذ نحو ٦٦ مليون سنة، اختفى فيه أكثر من ٧٥٪ من أنواع الكائنات، ومنها معظم الديناصورات (ص٩٠ و٩٧).'
  };

  function mount(root) {
    if (!root) return;
    if (!document.getElementById('azw-31-css')) {
      var st = document.createElement('style'); st.id = 'azw-31-css'; st.textContent = CSS; document.head.appendChild(st);
    }
    root.innerHTML = '';
    var box = h('div', 'azw-31');

    var hd = h('div', 'hd');
    hd.appendChild(h('span', 'tag', 'تفاعل سريع'));
    hd.appendChild(h('span', 'ttl', 'تنقّل في الزمن الجيولوجي'));
    box.appendChild(hd);
    box.appendChild(h('div', 'sb', 'اضغط على أي حقبة وشوف مداها وأشكال الحياة اللي ميّزتها.'));

    var rail = h('div', 'rail');
    var panel = h('div', 'panel', 'دهر الحياة الظاهرة ينقسم إلى ثلاث حقب — اضغط على واحدة.');
    var els = [];
    ERAS.forEach(function (E, i) {
      var b = h('button', 'era' + (i === 0 ? ' on' : ''));
      b.type = 'button';
      b.style.background = E.bg;
      b.appendChild(h('b', null, E.n));
      b.appendChild(h('span', null, E.r));
      b.addEventListener('click', function () {
        els.forEach(function (x) { x.className = 'era'; });
        b.className = 'era on';
        panel.innerHTML = '';
        panel.appendChild(h('b', null, E.n + ' (' + E.r + '): '));
        panel.appendChild(document.createTextNode(E.info));
      });
      els.push(b);
      rail.appendChild(b);
    });
    box.appendChild(rail);
    box.appendChild(panel);
    box.appendChild(h('div', 'arrow', 'من الأقدم إلى الأحدث: الحياة القديمة ← الحياة المتوسطة ← الحياة الحديثة'));
    box.appendChild(h('div', 'src', 'المصدر: كتاب العلوم — الثالث الإعدادي — الترم الأول — ص٩٦–٩٧ (شكل ٣) وص٩٠.'));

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
        else { b.className = 'opt bad'; b.disabled = true; qf.className = 'qf bad show'; qf.textContent = 'مش الإجابة. ارجع لبطاقة حقبة الحياة المتوسطة.'; }
      });
      qw.appendChild(b);
    });
    qw.appendChild(qf);
    box.appendChild(qw);

    root.appendChild(box);
    panel.innerHTML = '';
    panel.appendChild(h('b', null, ERAS[0].n + ' (' + ERAS[0].r + '): '));
    panel.appendChild(document.createTextNode(ERAS[0].info));
  }

  NS.widgets[ID] = { id: ID, lesson: 'science:3:1', lessonTitle: 'الأزمنة الجيولوجية', title: 'تنقّل في الزمن الجيولوجي', mount: mount };
  function auto() {
    var n = document.querySelectorAll('[data-science-widget="' + ID + '"]');
    for (var i = 0; i < n.length; i++) mount(n[i]);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto); else auto();
})();
