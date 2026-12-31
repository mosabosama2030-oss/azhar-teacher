/* =====================================================================
   widget-science-1-0 — ودجت داخل شاشة الدرس
   الدرس: science:1:0 «التيار الكهربي» (الوحدة الثانية — ص٣٥–٤٥)
   الفكرة الأساسية: شدة التيار = كمية الشحنة ÷ الزمن  (I = Q / t)
   الاستخدام: <div data-science-widget="widget-science-1-0"></div>
   المصدر: كتاب العلوم — الثالث الإعدادي — الترم الأول — ص٣٧
   ===================================================================== */
(function () {
  'use strict';
  var NS = (window.AzharScience = window.AzharScience || { labs: {}, widgets: {} });
  if (!NS.widgets) NS.widgets = {};
  var ID = 'widget-science-1-0';

  function h(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }

  var CSS = [
    '.azw-10{font-family:"Segoe UI",Tahoma,"Noto Naskh Arabic",serif;direction:rtl;color:#12211b;background:#fff;',
    'border:1px solid #e6e1d3;border-radius:20px;padding:16px;}',
    '.azw-10 *{box-sizing:border-box;}',
    '.azw-10 .hd{display:flex;align-items:center;gap:8px;margin-bottom:4px;flex-wrap:wrap;}',
    '.azw-10 .tag{background:#f7f4ec;border:1px solid #e6e1d3;color:#0c3a2d;font-size:11px;padding:3px 9px;border-radius:999px;}',
    '.azw-10 .ttl{font-weight:700;font-size:15px;color:#0c3a2d;}',
    '.azw-10 .sb{font-size:12px;color:#6c7c74;margin:2px 0 12px;line-height:1.7;}',
    '.azw-10 .grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;}',
    '.azw-10 .ctl{background:#f7f4ec;border:1px solid #e6e1d3;border-radius:14px;padding:10px 12px;}',
    '.azw-10 .ctl label{display:flex;justify-content:space-between;font-size:12.5px;font-weight:700;color:#15523f;margin-bottom:8px;}',
    '.azw-10 .ctl output{color:#c8a53c;font-variant-numeric:tabular-nums;}',
    '.azw-10 input[type=range]{width:100%;accent-color:#15523f;}',
    '.azw-10 .meter{margin-top:12px;background:linear-gradient(180deg,#0b2f25,#0c3a2d);border-radius:14px;padding:14px;text-align:center;color:#fff;}',
    '.azw-10 .meter .big{font-size:26px;font-weight:700;color:#efdca6;font-variant-numeric:tabular-nums;direction:ltr;}',
    '.azw-10 .meter .lbl{font-size:11.5px;color:#cfe6dc;margin-top:2px;}',
    '.azw-10 .bar{height:10px;background:rgba(255,255,255,.15);border-radius:999px;margin-top:10px;overflow:hidden;}',
    '.azw-10 .bar i{display:block;height:100%;background:linear-gradient(90deg,#c8a53c,#efdca6);width:0;transition:width .25s;}',
    '.azw-10 .eq{margin-top:10px;font-size:12.5px;color:#6c7c74;line-height:1.8;}',
    '.azw-10 .q{margin-top:14px;border-top:1px dashed #e6e1d3;padding-top:12px;}',
    '.azw-10 .qt{font-size:13.5px;font-weight:700;line-height:1.7;margin-bottom:9px;}',
    '.azw-10 .opt{display:block;width:100%;text-align:right;border:1px solid #e6e1d3;background:#f7f4ec;border-radius:12px;',
    'padding:9px 11px;margin-bottom:7px;font-size:13px;font-family:inherit;cursor:pointer;color:#12211b;}',
    '.azw-10 .opt:hover{background:#fff;}',
    '.azw-10 .opt.ok{background:#2f7d5d;border-color:#2f7d5d;color:#fff;}',
    '.azw-10 .opt.bad{background:#fbe9e5;border-color:#b4452f;color:#b4452f;}',
    '.azw-10 .qf{display:none;font-size:12.5px;line-height:1.8;border-radius:12px;padding:10px 12px;margin-top:4px;}',
    '.azw-10 .qf.show{display:block;}',
    '.azw-10 .qf.ok{background:#eef7f2;border:1px solid #cbe7d9;color:#1d5b43;}',
    '.azw-10 .qf.bad{background:#fdf1ee;border:1px solid #f2d3cb;color:#8e3a28;}',
    '.azw-10 .src{font-size:11px;color:#6c7c74;margin-top:8px;}'
  ].join('');

  var Q = {
    q: 'مرّت شحنة ١٢ كولوم في سلك خلال ٤ ثوانٍ: ما شدة التيار؟',
    opts: ['٤٨ أمبير', '٣ أمبير', '٨ أمبير'],
    ans: 1,
    why: 'I = Q ÷ t = ١٢ ÷ ٤ = ٣ أمبير (ص٣٧).'
  };

  function mount(root) {
    if (!root) return;
    if (!document.getElementById('azw-10-css')) {
      var st = document.createElement('style'); st.id = 'azw-10-css'; st.textContent = CSS; document.head.appendChild(st);
    }
    root.innerHTML = '';
    var box = h('div', 'azw-10');

    var hd = h('div', 'hd');
    hd.appendChild(h('span', 'tag', 'تفاعل سريع'));
    hd.appendChild(h('span', 'ttl', 'الشحنة والزمن يصنعان التيار'));
    box.appendChild(hd);
    box.appendChild(h('div', 'sb', 'غيّر كمية الشحنة أو الزمن وشوف شدة التيار بتتغير إزاي في الأميتر.'));

    var grid = h('div', 'grid');

    var c1 = h('div', 'ctl');
    var l1 = h('label'); l1.appendChild(h('span', null, 'الشحنة Q (كولوم)'));
    var o1 = h('output', null, '١٢');
    l1.appendChild(o1);
    var q = document.createElement('input');
    q.type = 'range'; q.min = '1'; q.max = '40'; q.step = '1'; q.value = '12';
    c1.appendChild(l1); c1.appendChild(q);

    var c2 = h('div', 'ctl');
    var l2 = h('label'); l2.appendChild(h('span', null, 'الزمن t (ثانية)'));
    var o2 = h('output', null, '٤');
    l2.appendChild(o2);
    var t = document.createElement('input');
    t.type = 'range'; t.min = '1'; t.max = '20'; t.step = '1'; t.value = '4';
    c2.appendChild(l2); c2.appendChild(t);

    grid.appendChild(c1); grid.appendChild(c2);
    box.appendChild(grid);

    var meter = h('div', 'meter');
    var big = h('div', 'big', '3 A');
    var lbl = h('div', 'lbl', 'شدة التيار');
    var bar = h('div', 'bar');
    var fill = h('i');
    bar.appendChild(fill);
    meter.appendChild(big); meter.appendChild(lbl); meter.appendChild(bar);
    box.appendChild(meter);

    var eq = h('div', 'eq', '');
    box.appendChild(eq);
    box.appendChild(h('div', 'src', 'المصدر: كتاب العلوم — الثالث الإعدادي — الترم الأول — ص٣٧ (I = Q ÷ t).'));

    function fmt(n) { return (Math.round(n * 100) / 100).toString().replace('.', '٫'); }

    function update() {
      var qv = parseFloat(q.value), tv = parseFloat(t.value);
      var i = qv / tv;
      o1.textContent = fmt(qv);
      o2.textContent = fmt(tv);
      big.textContent = fmt(i) + ' A';
      fill.style.width = Math.min(100, (i / 10) * 100) + '%';
      eq.textContent = 'I = Q ÷ t = ' + fmt(qv) + ' ÷ ' + fmt(tv) + ' = ' + fmt(i) + ' أمبير.';
    }
    q.addEventListener('input', update);
    t.addEventListener('input', update);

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
        else { b.className = 'opt bad'; b.disabled = true; qf.className = 'qf bad show'; qf.textContent = 'مش الإجابة. القانون I = Q ÷ t، جرّب تحسبها بنفسك.'; }
      });
      qw.appendChild(b);
    });
    qw.appendChild(qf);
    box.appendChild(qw);

    root.appendChild(box);
    update();
  }

  NS.widgets[ID] = { id: ID, lesson: 'science:1:0', lessonTitle: 'التيار الكهربي', title: 'الشحنة والزمن يصنعان التيار', mount: mount };
  function auto() {
    var n = document.querySelectorAll('[data-science-widget="' + ID + '"]');
    for (var i = 0; i < n.length; i++) mount(n[i]);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto); else auto();
})();
