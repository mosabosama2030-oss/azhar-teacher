/* =====================================================================
   معمل العلوم التفاعلي — وحدة تنوع الصفات (الوراثة)
   ملف مستقل: لا يعتمد على أي مكتبة خارجية، ولا يلمس ملفات المحرك.
   الاستخدام عند الدمج:
     <script src="lab-genetics.js"></script>
     <div data-science-lab="lab-genetics"></div>
   أو: AzharScience.labs['lab-genetics'].mount(el)
   المصدر: كتاب العلوم — الثالث الإعدادي — الترم الأول — ص٦٧–٦٩
   (الأليلات السائدة والمتنحية، الرموز BB / Bb / bb، وتجارب مندل ونسبة ٣ : ١)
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
    '.azs-gene{font-family:"Segoe UI",Tahoma,"Noto Naskh Arabic",serif;direction:rtl;color:#12211b;}',
    '.azs-gene *{box-sizing:border-box;}',
    '.azs-gene .card{background:#fff;border:1px solid #e6e1d3;border-radius:20px;padding:16px;margin-bottom:14px;}',
    '.azs-gene h3{margin:0 0 6px;font-size:17px;color:#0c3a2d;}',
    '.azs-gene .sub{font-size:12.5px;color:#6c7c74;line-height:1.8;margin:0;}',
    '.azs-gene .picks{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:14px;}',
    '.azs-gene .pick{background:#f7f4ec;border:1px solid #e6e1d3;border-radius:14px;padding:10px 12px;}',
    '.azs-gene .pick label{display:block;font-size:12.5px;font-weight:700;color:#15523f;margin-bottom:8px;}',
    '.azs-gene .pick select{width:100%;font-family:inherit;font-size:13.5px;padding:8px 10px;border-radius:10px;',
    'border:1px solid #dcd6c4;background:#fff;color:#12211b;}',
    '.azs-gene .grid{display:grid;grid-template-columns:52px 1fr 1fr;grid-template-rows:52px 1fr 1fr;gap:8px;',
    'margin-top:16px;direction:ltr;}',
    '.azs-gene .hcell{background:#0c3a2d;color:#efdca6;border-radius:12px;display:flex;align-items:center;',
    'justify-content:center;font-weight:700;font-size:14px;direction:ltr;}',
    '.azs-gene .cell{background:#f7f4ec;border:1px solid #e6e1d3;border-radius:12px;display:flex;flex-direction:column;',
    'align-items:center;justify-content:center;min-height:62px;transition:background .25s,border-color .25s;}',
    '.azs-gene .cell b{font-size:16px;direction:ltr;letter-spacing:1px;color:#0c3a2d;}',
    '.azs-gene .cell span{font-size:10.5px;color:#6c7c74;margin-top:2px;}',
    '.azs-gene .cell.dom{background:#fdf6e3;border-color:#e6d29a;}',
    '.azs-gene .cell.rec{background:#eef4f1;border-color:#cfe0d8;}',
    '.azs-gene .ratio{margin-top:14px;}',
    '.azs-gene .bar{height:14px;border-radius:999px;overflow:hidden;display:flex;border:1px solid #e6e1d3;}',
    '.azs-gene .bar i{display:block;height:100%;}',
    '.azs-gene .bar .d{background:#c8a53c;}',
    '.azs-gene .bar .r{background:#2f7d5d;}',
    '.azs-gene .legend{display:flex;gap:14px;font-size:11.5px;color:#6c7c74;margin-top:7px;flex-wrap:wrap;}',
    '.azs-gene .dot{display:inline-block;width:9px;height:9px;border-radius:50%;margin-inline-end:5px;}',
    '.azs-gene .note{font-size:12px;color:#6c7c74;margin-top:10px;line-height:1.9;}',
    '.azs-gene .src{font-size:11px;color:#6c7c74;margin-top:8px;}',
    '.azs-gene .q{font-size:13.5px;font-weight:700;line-height:1.8;margin-bottom:9px;}',
    '.azs-gene .opt{display:block;width:100%;text-align:right;border:1px solid #e6e1d3;background:#f7f4ec;border-radius:12px;',
    'padding:9px 11px;margin-bottom:7px;font-size:13px;font-family:inherit;cursor:pointer;color:#12211b;}',
    '.azs-gene .opt:hover{background:#fff;}',
    '.azs-gene .opt.ok{background:#2f7d5d;border-color:#2f7d5d;color:#fff;}',
    '.azs-gene .opt.bad{background:#fbe9e5;border-color:#b4452f;color:#b4452f;}',
    '.azs-gene .fb{display:none;font-size:12.5px;line-height:1.8;border-radius:12px;padding:10px 12px;margin-top:4px;}',
    '.azs-gene .fb.show{display:block;}',
    '.azs-gene .fb.ok{background:#eef7f2;border:1px solid #cbe7d9;color:#1d5b43;}',
    '.azs-gene .fb.bad{background:#fdf1ee;border:1px solid #f2d3cb;color:#8e3a28;}',
    '.azs-gene .exnav{display:flex;justify-content:space-between;align-items:center;margin-top:10px;}',
    '.azs-gene .exnav button{background:#0c3a2d;color:#fff;border:0;border-radius:12px;padding:8px 14px;font-size:12.5px;font-family:inherit;cursor:pointer;}',
    '.azs-gene .prog{font-size:12px;color:#6c7c74;}'
  ].join('');

  var EX = [
    { q: 'في تلقيح بين Bb × Bb، ما نسبة الأبناء التي تظهر عليها الصفة السائدة؟',
      opts: ['٣ : ١ (ثلاثة سائدة إلى واحد متنحي)', '١ : ١', 'كل الأبناء سائدة'], ans: 0,
      why: 'Bb × Bb يعطي BB وBb وBb وbb، فتظهر الصفة السائدة في ٣ من ٤ ونسبة ٣ : ١ (الكتاب ص٦٨–٦٩).' },
    { q: 'كيف نكتب الجيل النقي للصفة المتنحية؟',
      opts: ['BB', 'Bb', 'bb'], ans: 2,
      why: 'الصفة المتنحية لا تظهر إلا إذا كان الأليلان متنحيين، أي bb (ص٦٧).' },
    { q: 'الفرد الذي طرزه الجيني Bb، ماذا نسميه؟',
      opts: ['نقي سائد', 'خليط (هجين) ويظهر عليه الصفة السائدة', 'نقي متنحٍ'], ans: 1,
      why: 'وجود أليل سائد واحد B كافٍ لظهور الصفة السائدة، فالفرد Bb هجين يظهر سائدًا (ص٦٧–٦٨).' },
    { q: 'لو كان الأب bb والأم bb، ما الطرز الجينية المحتملة للأبناء؟',
      opts: ['كلها Bb', 'كلها bb', 'نصفها BB ونصفها bb'], ans: 1,
      why: 'كل أب يأخذ أليلًا من كل والد: b من الأب وb من الأم، فكل الأبناء bb (ص٦٨).' }
  ];

  function mount(root) {
    if (!root) return;
    if (!document.getElementById('azs-gene-css')) {
      var st = document.createElement('style');
      st.id = 'azs-gene-css';
      st.textContent = CSS;
      document.head.appendChild(st);
    }
    root.innerHTML = '';

    var box = h('div', 'azs-gene');

    var card = h('div', 'card');
    card.appendChild(h('h3', null, 'معمل الوراثة: مربع بانيت'));
    card.appendChild(h('p', 'sub',
      'اختر الطرز الجينية للأبوين وشوف صفات الأبناء المحتملة ونسبتها. الحرف الكبير أليل سائد، والصغير أليل متنحٍ.'));

    var picks = h('div', 'picks');
    var opts = [['BB', 'BB — نقي سائد'], ['Bb', 'Bb — هجين'], ['bb', 'bb — نقي متنحٍ']];

    function mkPick(labelTxt, def) {
      var d = h('div', 'pick');
      var lab = h('label', null, labelTxt);
      var sel = document.createElement('select');
      opts.forEach(function (o) {
        var op = document.createElement('option');
        op.value = o[0]; op.textContent = o[1];
        if (o[0] === def) op.selected = true;
        sel.appendChild(op);
      });
      d.appendChild(lab); d.appendChild(sel);
      picks.appendChild(d);
      return sel;
    }
    var faSel = mkPick('الأب', 'Bb');
    var moSel = mkPick('الأم', 'Bb');
    card.appendChild(picks);

    var grid = h('div', 'grid');
    var hc = h('div', 'hcell', '');
    var topA = h('div', 'hcell', 'B');
    var topB = h('div', 'hcell', 'b');
    var leftA = h('div', 'hcell', 'B');
    var leftB = h('div', 'hcell', 'b');
    grid.appendChild(hc); grid.appendChild(topA); grid.appendChild(topB);
    grid.appendChild(leftA);
    var c1 = h('div', 'cell'), c2 = h('div', 'cell');
    grid.appendChild(c1); grid.appendChild(c2);
    grid.appendChild(leftB);
    var c3 = h('div', 'cell'), c4 = h('div', 'cell');
    grid.appendChild(c3); grid.appendChild(c4);
    card.appendChild(grid);

    var ratio = h('div', 'ratio');
    var bar = h('div', 'bar');
    var dSeg = h('i', 'd'); var rSeg = h('i', 'r');
    bar.appendChild(dSeg); bar.appendChild(rSeg);
    ratio.appendChild(bar);
    var legend = h('div', 'legend');
    var l1 = h('span');
    l1.appendChild(h('span', 'dot')); // filled below via style
    l1.appendChild(document.createTextNode('تظهر عليها الصفة السائدة'));
    var l2 = h('span');
    l2.appendChild(h('span', 'dot'));
    l2.appendChild(document.createTextNode('تظهر عليها الصفة المتنحية'));
    legend.appendChild(l1); legend.appendChild(l2);
    ratio.appendChild(legend);
    card.appendChild(ratio);

    var note = h('div', 'note', '');
    card.appendChild(note);
    card.appendChild(h('div', 'src',
      'المصدر: كتاب العلوم — الثالث الإعدادي — الترم الأول — ص٦٧–٦٩ (الأليلات السائدة والمتنحية، ومربع بانيت ونسبة ٣ : ١).'));
    box.appendChild(card);

    var exCard = h('div', 'card');
    exCard.appendChild(h('h3', null, 'تدريبات سريعة'));
    var exWrap = h('div');
    exCard.appendChild(exWrap);
    box.appendChild(exCard);
    root.appendChild(box);

    /* تلوين المفتاح */
    l1.firstChild.style.background = '#c8a53c';
    l2.firstChild.style.background = '#2f7d5d';

    var cells = [c1, c2, c3, c4];

    function alleles(g) { return g.split(''); }

    function phenotype(g) { return g.indexOf('B') >= 0 ? 'dom' : 'rec'; }

    function render() {
      var f = alleles(faSel.value), m = alleles(moSel.value);
      topA.textContent = m[0]; topB.textContent = m[1];
      leftA.textContent = f[0]; leftB.textContent = f[1];

      var combos = [
        f[0] + m[0], f[0] + m[1],
        f[1] + m[0], f[1] + m[1]
      ];
      /* ترتيب الحروف: السائد أولًا */
      combos = combos.map(function (c) {
        var a = c[0], b = c[1];
        if (a === 'b' && b === 'B') return 'Bb';
        return a + b;
      });

      var dom = 0;
      combos.forEach(function (c, i) {
        var ph = phenotype(c);
        if (ph === 'dom') dom++;
        cells[i].className = 'cell ' + ph;
        cells[i].innerHTML = '';
        cells[i].appendChild(h('b', null, c));
        cells[i].appendChild(h('span', null, ph === 'dom' ? 'سائدة' : 'متنحية'));
      });
      var rec = 4 - dom;
      dSeg.style.width = (dom / 4 * 100) + '%';
      rSeg.style.width = (rec / 4 * 100) + '%';

      var txt;
      if (dom === 4) txt = 'كل الأبناء تظهر عليهم الصفة السائدة (٤ : ٠).';
      else if (dom === 0) txt = 'كل الأبناء تظهر عليهم الصفة المتنحية (٠ : ٤).';
      else if (dom === 3) txt = 'النسبة ٣ سائدة : ١ متنحية، وهي نسبة الجيل الثاني في تجارب مندل.';
      else txt = 'النسبة ١ : ١ (اثنان سائدة واثنان متنحية).';
      note.textContent = txt + ' الطرز الجينية الناتجة: ' + combos.join('، ') + '.';
    }

    faSel.addEventListener('change', render);
    moSel.addEventListener('change', render);

    /* التمارين */
    var ei = 0, solved = false;
    function renderEx() {
      exWrap.innerHTML = '';
      var e = EX[ei];
      solved = false;
      exWrap.appendChild(h('div', 'q', (ei + 1) + ') ' + e.q));
      var fb = h('div', 'fb');
      e.opts.forEach(function (o, i) {
        var b = h('button', 'opt', o);
        b.type = 'button';
        b.addEventListener('click', function () {
          if (solved) return;
          if (i === e.ans) {
            solved = true;
            b.className = 'opt ok';
            fb.className = 'fb ok show';
            fb.textContent = 'صح. ' + e.why;
          } else {
            b.className = 'opt bad';
            b.disabled = true;
            fb.className = 'fb bad show';
            fb.textContent = 'مش الإجابة. جرّب تاني، أو جرّب نفس التلقيح في المربع فوق وشوف الناتج.';
          }
        });
        exWrap.appendChild(b);
      });
      exWrap.appendChild(fb);
      var nav = h('div', 'exnav');
      var prog = h('div', 'prog', 'سؤال ' + (ei + 1) + ' من ' + EX.length);
      var nb = h('button', null, ei === EX.length - 1 ? 'إعادة من الأول' : 'السؤال التالي');
      nb.type = 'button';
      nb.addEventListener('click', function () {
        ei = ei === EX.length - 1 ? 0 : ei + 1;
        renderEx();
      });
      nav.appendChild(nb); nav.appendChild(prog);
      exWrap.appendChild(nav);
    }

    render(); renderEx();
  }

  NS.labs['lab-genetics'] = {
    id: 'lab-genetics',
    title: 'معمل الوراثة',
    unit: 'الوحدة الثالثة — تنوع الصفات',
    mount: mount
  };

  function auto() {
    var nodes = document.querySelectorAll('[data-science-lab="lab-genetics"]');
    for (var i = 0; i < nodes.length; i++) mount(nodes[i]);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto);
  else auto();
})();
