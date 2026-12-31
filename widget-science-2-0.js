/* =====================================================================
   widget-science-2-0 — ودجت داخل شاشة الدرس
   الدرس: science:2:0 «الوراثة» (الوحدة الثالثة — ص٦٥–٧٤)
   الفكرة الأساسية: الأليل السائد يظهر أثره بوجود نسخة واحدة، والمتنحي يحتاج نسختين.
   الاستخدام: <div data-science-widget="widget-science-2-0"></div>
   المصدر: كتاب العلوم — الثالث الإعدادي — الترم الأول — ص٦٧–٦٩
   ===================================================================== */
(function () {
  'use strict';
  var NS = (window.AzharScience = window.AzharScience || { labs: {}, widgets: {} });
  if (!NS.widgets) NS.widgets = {};
  var ID = 'widget-science-2-0';

  function h(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }

  var CSS = [
    '.azw-20{font-family:"Segoe UI",Tahoma,"Noto Naskh Arabic",serif;direction:rtl;color:#12211b;background:#fff;',
    'border:1px solid #e6e1d3;border-radius:20px;padding:16px;}',
    '.azw-20 *{box-sizing:border-box;}',
    '.azw-20 .hd{display:flex;align-items:center;gap:8px;margin-bottom:4px;flex-wrap:wrap;}',
    '.azw-20 .tag{background:#f7f4ec;border:1px solid #e6e1d3;color:#0c3a2d;font-size:11px;padding:3px 9px;border-radius:999px;}',
    '.azw-20 .ttl{font-weight:700;font-size:15px;color:#0c3a2d;}',
    '.azw-20 .sb{font-size:12px;color:#6c7c74;margin:2px 0 12px;line-height:1.7;}',
    '.azw-20 .parents{display:flex;gap:10px;justify-content:center;margin-bottom:10px;flex-wrap:wrap;}',
    '.azw-20 .p{background:#0c3a2d;color:#efdca6;border-radius:12px;padding:7px 14px;font-size:13px;font-weight:700;direction:ltr;}',
    '.azw-20 .grid{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;}',
    '.azw-20 .cell{background:#f7f4ec;border:1px dashed #dcd6c4;border-radius:12px;min-height:66px;display:flex;',
    'flex-direction:column;align-items:center;justify-content:center;cursor:pointer;font-size:12px;color:#8b9a93;',
    'transition:background .25s,border-color .25s;}',
    '.azw-20 .cell b{font-size:17px;direction:ltr;color:#0c3a2d;display:none;}',
    '.azw-20 .cell span{display:none;font-size:11px;margin-top:2px;}',
    '.azw-20 .cell.open{cursor:default;border-style:solid;}',
    '.azw-20 .cell.open b,.azw-20 .cell.open span{display:block;}',
    '.azw-20 .cell.open .ph{color:#6c7c74;}',
    '.azw-20 .cell.dom{background:#fdf6e3;border-color:#e6d29a;}',
    '.azw-20 .cell.rec{background:#eef4f1;border-color:#cfe0d8;}',
    '.azw-20 .ratio{margin-top:10px;font-size:12.5px;color:#15523f;line-height:1.85;min-height:22px;}',
    '.azw-20 .q{margin-top:14px;border-top:1px dashed #e6e1d3;padding-top:12px;}',
    '.azw-20 .qt{font-size:13.5px;font-weight:700;line-height:1.7;margin-bottom:9px;}',
    '.azw-20 .opt{display:block;width:100%;text-align:right;border:1px solid #e6e1d3;background:#f7f4ec;border-radius:12px;',
    'padding:9px 11px;margin-bottom:7px;font-size:13px;font-family:inherit;cursor:pointer;color:#12211b;}',
    '.azw-20 .opt:hover{background:#fff;}',
    '.azw-20 .opt.ok{background:#2f7d5d;border-color:#2f7d5d;color:#fff;}',
    '.azw-20 .opt.bad{background:#fbe9e5;border-color:#b4452f;color:#b4452f;}',
    '.azw-20 .qf{display:none;font-size:12.5px;line-height:1.8;border-radius:12px;padding:10px 12px;margin-top:4px;}',
    '.azw-20 .qf.show{display:block;}',
    '.azw-20 .qf.ok{background:#eef7f2;border:1px solid #cbe7d9;color:#1d5b43;}',
    '.azw-20 .qf.bad{background:#fdf1ee;border:1px solid #f2d3cb;color:#8e3a28;}',
    '.azw-20 .src{font-size:11px;color:#6c7c74;margin-top:8px;}'
  ].join('');

  var COMBOS = ['BB', 'Bb', 'Bb', 'bb'];
  var Q = {
    q: 'في تلقيح Bb × Bb: كم واحد من كل ٤ يظهر عليه الصفة المتنحية؟',
    opts: ['واحد', 'اتنين', 'ثلاثة'],
    ans: 0,
    why: 'الناتج BB وBb وBb وbb: ثلاثة تظهر عليهم الصفة السائدة وواحد فقط متنحٍ، أي نسبة ٣ : ١ (ص٦٨–٦٩).'
  };

  function mount(root) {
    if (!root) return;
    if (!document.getElementById('azw-20-css')) {
      var st = document.createElement('style'); st.id = 'azw-20-css'; st.textContent = CSS; document.head.appendChild(st);
    }
    root.innerHTML = '';
    var box = h('div', 'azw-20');

    var hd = h('div', 'hd');
    hd.appendChild(h('span', 'tag', 'تفاعل سريع'));
    hd.appendChild(h('span', 'ttl', 'اكشف صفات الأبناء'));
    box.appendChild(hd);
    box.appendChild(h('div', 'sb', 'أب هجين Bb × أم هجينة Bb. اضغط على كل خانة عشان تعرف الطرز الجيني والصفة اللي تظهر.'));

    var parents = h('div', 'parents');
    parents.appendChild(h('div', 'p', 'الأب: Bb'));
    parents.appendChild(h('div', 'p', 'الأم: Bb'));
    box.appendChild(parents);

    var grid = h('div', 'grid');
    var ratio = h('div', 'ratio', '');
    var opened = 0, dom = 0;

    COMBOS.forEach(function (c, i) {
      var cell = h('div', 'cell');
      cell.appendChild(document.createTextNode('اضغط للكشف'));
      var b = h('b', null, c);
      var ph = h('span', 'ph', c.indexOf('B') >= 0 ? 'تظهر الصفة السائدة' : 'تظهر الصفة المتنحية');
      cell.appendChild(b);
      cell.appendChild(ph);
      cell.addEventListener('click', function () {
        if (cell.className.indexOf('open') >= 0) return;
        var isDom = c.indexOf('B') >= 0;
        cell.className = 'cell open ' + (isDom ? 'dom' : 'rec');
        if (isDom) dom++;
        opened++;
        if (opened === 4) {
          ratio.textContent = 'النتيجة: ' + dom + ' تظهر عليهم الصفة السائدة و' + (4 - dom) + ' متنحٍ، أي نسبة ٣ : ١.';
        } else {
          ratio.textContent = 'كشفت ' + opened + ' من ٤.';
        }
      });
      grid.appendChild(cell);
    });
    box.appendChild(grid);
    box.appendChild(ratio);
    box.appendChild(h('div', 'src', 'المصدر: كتاب العلوم — الثالث الإعدادي — الترم الأول — ص٦٧–٦٩.'));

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
        else { b.className = 'opt bad'; b.disabled = true; qf.className = 'qf bad show'; qf.textContent = 'مش الإجابة. عدّ الخانات اللي ظهرت عليها الصفة المتنحية فوق.'; }
      });
      qw.appendChild(b);
    });
    qw.appendChild(qf);
    box.appendChild(qw);

    root.appendChild(box);
  }

  NS.widgets[ID] = { id: ID, lesson: 'science:2:0', lessonTitle: 'الوراثة', title: 'اكشف صفات الأبناء', mount: mount };
  function auto() {
    var n = document.querySelectorAll('[data-science-widget="' + ID + '"]');
    for (var i = 0; i < n.length; i++) mount(n[i]);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto); else auto();
})();
