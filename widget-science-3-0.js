/* =====================================================================
   widget-science-3-0 — ودجت داخل شاشة الدرس
   الدرس: science:3:0 «السجل الحفري» (الوحدة الرابعة — ص٨٥–٩٤)
   الفكرة الأساسية: ترتيب الطبقات يرتب الزمن؛ الطبقة الأعمق أقدم،
   وحفريات اللافقاريات أعمق من حفريات الفقاريات.
   الاستخدام: <div data-science-widget="widget-science-3-0"></div>
   المصدر: كتاب العلوم — الثالث الإعدادي — الترم الأول — ص٨٦–٨٩
   ===================================================================== */
(function () {
  'use strict';
  var NS = (window.AzharScience = window.AzharScience || { labs: {}, widgets: {} });
  if (!NS.widgets) NS.widgets = {};
  var ID = 'widget-science-3-0';

  function h(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }

  var CSS = [
    '.azw-30{font-family:"Segoe UI",Tahoma,"Noto Naskh Arabic",serif;direction:rtl;color:#12211b;background:#fff;',
    'border:1px solid #e6e1d3;border-radius:20px;padding:16px;}',
    '.azw-30 *{box-sizing:border-box;}',
    '.azw-30 .hd{display:flex;align-items:center;gap:8px;margin-bottom:4px;flex-wrap:wrap;}',
    '.azw-30 .tag{background:#f7f4ec;border:1px solid #e6e1d3;color:#0c3a2d;font-size:11px;padding:3px 9px;border-radius:999px;}',
    '.azw-30 .ttl{font-weight:700;font-size:15px;color:#0c3a2d;}',
    '.azw-30 .sb{font-size:12px;color:#6c7c74;margin:2px 0 12px;line-height:1.7;}',
    '.azw-30 .strata{display:flex;flex-direction:column;gap:6px;}',
    '.azw-30 .layer{border-radius:12px;padding:10px 12px;display:flex;justify-content:space-between;align-items:center;',
    'gap:10px;cursor:pointer;font-size:12.5px;transition:transform .12s,box-shadow .2s;}',
    '.azw-30 .layer:hover{transform:translateX(-3px);}',
    '.azw-30 .layer.sel{box-shadow:0 0 0 3px rgba(200,165,60,.55);}',
    '.azw-30 .layer b{font-size:12.5px;}',
    '.azw-30 .layer span{font-size:11px;opacity:.85;}',
    '.azw-30 .info{margin-top:11px;background:#f7f4ec;border:1px solid #e6e1d3;border-radius:12px;padding:11px 12px;',
    'font-size:12.5px;line-height:1.9;min-height:58px;}',
    '.azw-30 .q{margin-top:14px;border-top:1px dashed #e6e1d3;padding-top:12px;}',
    '.azw-30 .qt{font-size:13.5px;font-weight:700;line-height:1.7;margin-bottom:9px;}',
    '.azw-30 .opt{display:block;width:100%;text-align:right;border:1px solid #e6e1d3;background:#f7f4ec;border-radius:12px;',
    'padding:9px 11px;margin-bottom:7px;font-size:13px;font-family:inherit;cursor:pointer;color:#12211b;}',
    '.azw-30 .opt:hover{background:#fff;}',
    '.azw-30 .opt.ok{background:#2f7d5d;border-color:#2f7d5d;color:#fff;}',
    '.azw-30 .opt.bad{background:#fbe9e5;border-color:#b4452f;color:#b4452f;}',
    '.azw-30 .qf{display:none;font-size:12.5px;line-height:1.8;border-radius:12px;padding:10px 12px;margin-top:4px;}',
    '.azw-30 .qf.show{display:block;}',
    '.azw-30 .qf.ok{background:#eef7f2;border:1px solid #cbe7d9;color:#1d5b43;}',
    '.azw-30 .qf.bad{background:#fdf1ee;border:1px solid #f2d3cb;color:#8e3a28;}',
    '.azw-30 .src{font-size:11px;color:#6c7c74;margin-top:8px;}'
  ].join('');

  var LAYERS = [
    { n: 'سطح الأرض', f: 'طبقة حديثة', bg: 'linear-gradient(135deg,#e8d9b0,#dcc78d)', ink: '#5a4a1e', info: 'أحدث الطبقات: أي حفرية فيها أحدث من كل اللي تحتها.' },
    { n: 'طبقة الثدييات', f: 'حفريات ثدييات', bg: 'linear-gradient(135deg,#d9e7df,#bcd4c7)', ink: '#1d4a37', info: 'أحدث من الطبقتين اللي تحتها، وحيواناتها أكثر تعقيدًا.' },
    { n: 'طبقة الفقاريات', f: 'حفريات أسماك', bg: 'linear-gradient(135deg,#d6e4f2,#b7cde6)', ink: '#1e3d5c', info: 'الفقاريات ظهرت بعد اللافقاريات، فحفرياتها أعلى من طبقة اللافقاريات.' },
    { n: 'الطبقة العميقة', f: 'حفريات لافقاريات', bg: 'linear-gradient(135deg,#cfc6b6,#b3a894)', ink: '#3a3227', info: 'أقدم الطبقات: اللافقاريات هي الأقدم في هذا التتابع الصخري.' }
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
    hd.appendChild(h('span', 'tag', 'تفاعل سريع'));
    hd.appendChild(h('span', 'ttl', 'مين الأقدم؟'));
    box.appendChild(hd);
    box.appendChild(h('div', 'sb', 'اضغط على أي طبقة وشوف حفرياتها وهل هي أقدم ولا أحدث.'));

    var strata = h('div', 'strata');
    var info = h('div', 'info', 'من فوق لتحت: الطبقات بتقدم في العمر.');
    var els = [];
    LAYERS.forEach(function (L, i) {
      var el = h('div', 'layer');
      el.style.background = L.bg;
      el.style.color = L.ink;
      el.appendChild(h('b', null, L.n));
      el.appendChild(h('span', null, L.f));
      el.addEventListener('click', function () {
        els.forEach(function (x) { x.className = 'layer'; });
        el.className = 'layer sel';
        var age = i === 0 ? 'أحدث طبقة' : i === LAYERS.length - 1 ? 'أقدم طبقة' : 'طبقة في الوسط';
        info.textContent = L.n + ' (' + age + '): ' + L.info;
      });
      els.push(el);
      strata.appendChild(el);
    });
    box.appendChild(strata);
    box.appendChild(info);
    box.appendChild(h('div', 'src', 'المصدر: كتاب العلوم — الثالث الإعدادي — الترم الأول — ص٨٦–٨٩.'));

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
        else { b.className = 'opt bad'; b.disabled = true; qf.className = 'qf bad show'; qf.textContent = 'مش الإجابة. افتكر إن الأعمق هو الأقدم.'; }
      });
      qw.appendChild(b);
    });
    qw.appendChild(qf);
    box.appendChild(qw);

    root.appendChild(box);
  }

  NS.widgets[ID] = { id: ID, lesson: 'science:3:0', lessonTitle: 'السجل الحفري', title: 'مين الأقدم؟', mount: mount };
  function auto() {
    var n = document.querySelectorAll('[data-science-widget="' + ID + '"]');
    for (var i = 0; i < n.length; i++) mount(n[i]);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto); else auto();
})();
