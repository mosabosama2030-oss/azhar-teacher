/* =====================================================================
   widget-science-0-1 — ودجت داخل شاشة الدرس
   الدرس: science:0:1 «الاحتراق والتلوث» (الوحدة الأولى — ص١٥–٢٤)
   الفكرة الأساسية: كمية الأكسجين تحدد نوع الاحتراق ونواتجه.
   الاستخدام: <div data-science-widget="widget-science-0-1"></div>
   المصدر: كتاب العلوم — الثالث الإعدادي — الترم الأول — ص١٨–١٩
   ===================================================================== */
(function () {
  'use strict';
  var NS = (window.AzharScience = window.AzharScience || { labs: {}, widgets: {} });
  if (!NS.widgets) NS.widgets = {};
  var ID = 'widget-science-0-1';

  function h(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }

  var CSS = [
    '.azw-01{font-family:"Segoe UI",Tahoma,"Noto Naskh Arabic",serif;direction:rtl;color:#12211b;background:#fff;',
    'border:1px solid #e6e1d3;border-radius:20px;padding:16px;}',
    '.azw-01 *{box-sizing:border-box;}',
    '.azw-01 .hd{display:flex;align-items:center;gap:8px;margin-bottom:4px;flex-wrap:wrap;}',
    '.azw-01 .tag{background:#f7f4ec;border:1px solid #e6e1d3;color:#0c3a2d;font-size:11px;padding:3px 9px;border-radius:999px;}',
    '.azw-01 .ttl{font-weight:700;font-size:15px;color:#0c3a2d;}',
    '.azw-01 .sb{font-size:12px;color:#6c7c74;margin:2px 0 12px;line-height:1.7;}',
    '.azw-01 .row{display:flex;gap:12px;align-items:stretch;flex-wrap:wrap;}',
    '.azw-01 .flamebox{flex:1 1 150px;min-width:140px;background:linear-gradient(180deg,#0b2f25,#0c3a2d);border-radius:14px;',
    'display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding:10px;min-height:130px;position:relative;overflow:hidden;}',
    '.azw-01 .flame{width:38px;height:64px;border-radius:50% 50% 46% 46%/62% 62% 38% 38%;transition:background .4s,height .4s;}',
    '.azw-01 .soot{position:absolute;top:8px;left:0;right:0;height:34px;opacity:0;transition:opacity .4s;}',
    '.azw-01 .soot i{position:absolute;width:4px;height:4px;border-radius:50%;background:#111;display:block;}',
    '.azw-01 .ctl{flex:1 1 200px;}',
    '.azw-01 .ctl label{display:flex;justify-content:space-between;font-size:12.5px;font-weight:700;color:#15523f;margin-bottom:8px;}',
    '.azw-01 .ctl output{color:#c8a53c;}',
    '.azw-01 input[type=range]{width:100%;accent-color:#15523f;}',
    '.azw-01 .eq{margin-top:10px;background:#f7f4ec;border:1px solid #e6e1d3;border-radius:12px;padding:10px;',
    'font-size:16px;font-weight:700;text-align:center;direction:ltr;color:#0c3a2d;}',
    '.azw-01 .fb{font-size:12.5px;line-height:1.85;border-radius:12px;padding:10px 12px;margin-top:10px;background:#fdf6e3;',
    'border:1px solid #e6d29a;color:#5a4a1e;}',
    '.azw-01 .q{margin-top:14px;border-top:1px dashed #e6e1d3;padding-top:12px;}',
    '.azw-01 .qt{font-size:13.5px;font-weight:700;line-height:1.7;margin-bottom:9px;}',
    '.azw-01 .opt{display:block;width:100%;text-align:right;border:1px solid #e6e1d3;background:#f7f4ec;border-radius:12px;',
    'padding:9px 11px;margin-bottom:7px;font-size:13px;font-family:inherit;cursor:pointer;color:#12211b;}',
    '.azw-01 .opt:hover{background:#fff;}',
    '.azw-01 .opt.ok{background:#2f7d5d;border-color:#2f7d5d;color:#fff;}',
    '.azw-01 .opt.bad{background:#fbe9e5;border-color:#b4452f;color:#b4452f;}',
    '.azw-01 .qf{display:none;font-size:12.5px;line-height:1.8;border-radius:12px;padding:10px 12px;margin-top:4px;}',
    '.azw-01 .qf.show{display:block;}',
    '.azw-01 .qf.ok{background:#eef7f2;border:1px solid #cbe7d9;color:#1d5b43;}',
    '.azw-01 .qf.bad{background:#fdf1ee;border:1px solid #f2d3cb;color:#8e3a28;}',
    '.azw-01 .src{font-size:11px;color:#6c7c74;margin-top:8px;}'
  ].join('');

  var STATES = {
    '3': { label: 'أكسجين كافٍ (احتراق تام)', eq: 'CH₄ + 2O₂ → CO₂ + 2H₂O',
      color: 'radial-gradient(circle at 50% 70%, #bfe9ff, #4aa8ff 55%, #2b6cb0)',
      soot: 0,
      fb: 'احتراق تام: الميثان يتحد بأكسجين كافٍ فينتج ثاني أكسيد الكربون وبخار الماء، ويُطلق طاقة كبيرة (الكتاب ص١٩).' },
    '2': { label: 'أكسجين أقل من اللازم', eq: '2CH₄ + 3O₂ → 2CO + 4H₂O',
      color: 'radial-gradient(circle at 50% 70%, #ffe0a3, #ff9f43 60%, #b45309)',
      soot: 0.35,
      fb: 'احتراق غير تام: نقص الأكسجين ينتج أول أكسيد الكربون CO وهو غاز سام، والطاقة الناتجة أقل (الكتاب ص١٩).' },
    '1': { label: 'أكسجين قليل جدًا', eq: 'CH₄ + O₂ → C + 2H₂O',
      color: 'radial-gradient(circle at 50% 70%, #ffd08a, #ff6b35 60%, #7c2d12)',
      soot: 1,
      fb: 'احتراق غير تام بشدة: يتكوّن الكربون (سخام أسود) مع بخار الماء، وهذا ما نراه في دخان السخام (الكتاب ص١٩).' }
  };

  var Q = {
    q: 'من اللي شفته: أي المعادلات تعبّر عن احتراق تام؟',
    opts: ['CH₄ + 2O₂ → CO₂ + 2H₂O', '2CH₄ + 3O₂ → 2CO + 4H₂O', 'CH₄ + O₂ → C + 2H₂O'],
    ans: 0,
    why: 'الاحتراق التام يحتاج أكسجينًا كافيًا فينتج ثاني أكسيد الكربون وبخار الماء، أما الناقص فينتج أول أكسيد الكربون أو الكربون (ص١٩).'
  };

  function mount(root) {
    if (!root) return;
    if (!document.getElementById('azw-01-css')) {
      var st = document.createElement('style'); st.id = 'azw-01-css'; st.textContent = CSS; document.head.appendChild(st);
    }
    root.innerHTML = '';
    var box = h('div', 'azw-01');

    var hd = h('div', 'hd');
    hd.appendChild(h('span', 'tag', 'تفاعل سريع'));
    hd.appendChild(h('span', 'ttl', 'كمية الأكسجين تغيّر النواتج'));
    box.appendChild(hd);
    box.appendChild(h('div', 'sb', 'حرّك كمية الأكسجين وشوف اللهب والنواتج والمعادلة بتتغير إزاي.'));

    var row = h('div', 'row');
    var flamebox = h('div', 'flamebox');
    var soot = h('div', 'soot');
    for (var i = 0; i < 12; i++) {
      var d = h('i');
      d.style.left = (6 + i * 8) + '%';
      d.style.top = ((i % 4) * 7) + 'px';
      soot.appendChild(d);
    }
    var flame = h('div', 'flame');
    flamebox.appendChild(soot);
    flamebox.appendChild(flame);
    row.appendChild(flamebox);

    var ctl = h('div', 'ctl');
    var lab = h('label');
    lab.appendChild(h('span', null, 'كمية الأكسجين'));
    var out = h('output', null, 'كافٍ');
    lab.appendChild(out);
    var rng = document.createElement('input');
    rng.type = 'range'; rng.min = '1'; rng.max = '3'; rng.step = '1'; rng.value = '3';
    ctl.appendChild(lab); ctl.appendChild(rng);
    var eq = h('div', 'eq', STATES['3'].eq);
    ctl.appendChild(eq);
    row.appendChild(ctl);
    box.appendChild(row);

    var fb = h('div', 'fb', STATES['3'].fb);
    box.appendChild(fb);
    box.appendChild(h('div', 'src', 'المصدر: كتاب العلوم — الثالث الإعدادي — الترم الأول — ص١٩.'));

    function update() {
      var s = STATES[rng.value];
      out.textContent = s.label;
      eq.textContent = s.eq;
      flame.style.background = s.color;
      flame.style.height = (rng.value === '1' ? 52 : rng.value === '2' ? 60 : 64) + 'px';
      soot.style.opacity = s.soot ? '1' : '0';
      fb.textContent = s.fb;
    }
    rng.addEventListener('input', update);

    var qw = h('div', 'q');
    qw.appendChild(h('div', 'qt', Q.q));
    var qf = h('div', 'qf');
    var done = false;
    Q.opts.forEach(function (o, k) {
      var b = h('button', 'opt', o);
      b.type = 'button';
      b.addEventListener('click', function () {
        if (done) return;
        if (k === Q.ans) {
          done = true; b.className = 'opt ok';
          qf.className = 'qf ok show'; qf.textContent = 'صح. ' + Q.why;
        } else {
          b.className = 'opt bad'; b.disabled = true;
          qf.className = 'qf bad show'; qf.textContent = 'مش الإجابة. شوف المعادلة اللي فوق لما الأكسجين يكون كافي.';
        }
      });
      qw.appendChild(b);
    });
    qw.appendChild(qf);
    box.appendChild(qw);

    root.appendChild(box);
    update();
  }

  NS.widgets[ID] = { id: ID, lesson: 'science:0:1', lessonTitle: 'الاحتراق والتلوث', title: 'كمية الأكسجين تغيّر النواتج', mount: mount };
  function auto() {
    var n = document.querySelectorAll('[data-science-widget="' + ID + '"]');
    for (var i = 0; i < n.length; i++) mount(n[i]);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto); else auto();
})();
