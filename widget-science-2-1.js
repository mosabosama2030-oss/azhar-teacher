/* =====================================================================
   widget-science-2-1 — ودجت داخل شاشة الدرس
   الدرس: science:2:1 «الانتخاب الطبيعي والصناعي» (الوحدة الثالثة — ص٧٥–٨٤)
   الفكرة الأساسية: الأفراد الأكثر ملاءمة للبيئة يبقون وينقلون صفاتهم للأجيال،
   فيزيد عددهم ويقل عدد الأقل ملاءمة.
   الاستخدام: <div data-science-widget="widget-science-2-1"></div>
   المصدر: كتاب العلوم — الثالث الإعدادي — الترم الأول — ص٧٩–٨٢
   ===================================================================== */
(function () {
  'use strict';
  var NS = (window.AzharScience = window.AzharScience || { labs: {}, widgets: {} });
  if (!NS.widgets) NS.widgets = {};
  var ID = 'widget-science-2-1';

  function h(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }

  var CSS = [
    '.azw-21{font-family:"Segoe UI",Tahoma,"Noto Naskh Arabic",serif;direction:rtl;color:#12211b;background:#fff;',
    'border:1px solid #e6e1d3;border-radius:20px;padding:16px;}',
    '.azw-21 *{box-sizing:border-box;}',
    '.azw-21 .hd{display:flex;align-items:center;gap:8px;margin-bottom:4px;flex-wrap:wrap;}',
    '.azw-21 .tag{background:#f7f4ec;border:1px solid #e6e1d3;color:#0c3a2d;font-size:11px;padding:3px 9px;border-radius:999px;}',
    '.azw-21 .ttl{font-weight:700;font-size:15px;color:#0c3a2d;}',
    '.azw-21 .sb{font-size:12px;color:#6c7c74;margin:2px 0 12px;line-height:1.7;}',
    '.azw-21 .ctl{background:#f7f4ec;border:1px solid #e6e1d3;border-radius:14px;padding:10px 12px;}',
    '.azw-21 .ctl label{display:flex;justify-content:space-between;font-size:12.5px;font-weight:700;color:#15523f;margin-bottom:8px;}',
    '.azw-21 .ctl output{color:#c8a53c;}',
    '.azw-21 input[type=range]{width:100%;accent-color:#15523f;}',
    '.azw-21 .scene{margin-top:12px;border-radius:14px;padding:12px;transition:background .4s;}',
    '.azw-21 .dots{display:flex;flex-wrap:wrap;gap:6px;min-height:76px;}',
    '.azw-21 .dot{width:14px;height:14px;border-radius:50%;transition:background .3s,opacity .3s;}',
    '.azw-21 .bars{margin-top:12px;}',
    '.azw-21 .barrow{display:flex;align-items:center;gap:8px;font-size:11.5px;color:#26362f;margin-bottom:6px;}',
    '.azw-21 .barrow .lab{width:96px;flex:0 0 auto;}',
    '.azw-21 .barrow .track{flex:1;height:12px;background:#f0ece0;border-radius:999px;overflow:hidden;border:1px solid #e6e1d3;}',
    '.azw-21 .barrow .track i{display:block;height:100%;transition:width .4s;}',
    '.azw-21 .barrow .pct{width:38px;text-align:left;font-variant-numeric:tabular-nums;color:#15523f;font-weight:700;}',
    '.azw-21 .actions{display:flex;gap:8px;margin-top:12px;}',
    '.azw-21 .actions button{flex:1;border:0;border-radius:12px;padding:9px;font-size:12.5px;font-family:inherit;cursor:pointer;}',
    '.azw-21 .gen{background:#0c3a2d;color:#fff;}',
    '.azw-21 .rst{background:#f7f4ec;color:#0c3a2d;border:1px solid #e6e1d3 !important;}',
    '.azw-21 .gen[disabled]{opacity:.45;cursor:default;}',
    '.azw-21 .note{font-size:12px;color:#6c7c74;line-height:1.85;margin-top:10px;min-height:20px;}',
    '.azw-21 .q{margin-top:14px;border-top:1px dashed #e6e1d3;padding-top:12px;}',
    '.azw-21 .qt{font-size:13.5px;font-weight:700;line-height:1.7;margin-bottom:9px;}',
    '.azw-21 .opt{display:block;width:100%;text-align:right;border:1px solid #e6e1d3;background:#f7f4ec;border-radius:12px;',
    'padding:9px 11px;margin-bottom:7px;font-size:13px;font-family:inherit;cursor:pointer;color:#12211b;}',
    '.azw-21 .opt:hover{background:#fff;}',
    '.azw-21 .opt.ok{background:#2f7d5d;border-color:#2f7d5d;color:#fff;}',
    '.azw-21 .opt.bad{background:#fbe9e5;border-color:#b4452f;color:#b4452f;}',
    '.azw-21 .qf{display:none;font-size:12.5px;line-height:1.8;border-radius:12px;padding:10px 12px;margin-top:4px;}',
    '.azw-21 .qf.show{display:block;}',
    '.azw-21 .qf.ok{background:#eef7f2;border:1px solid #cbe7d9;color:#1d5b43;}',
    '.azw-21 .qf.bad{background:#fdf1ee;border:1px solid #f2d3cb;color:#8e3a28;}',
    '.azw-21 .src{font-size:11px;color:#6c7c74;margin-top:8px;}'
  ].join('');

  var Q = {
    q: 'مع الأجيال، إيه اللي يحصل للأفراد الأقل ملاءمة للبيئة؟',
    opts: ['عددهم يقل لأنهم أقل قدرة على البقاء والتكاثر', 'عددهم يزيد', 'ما يتأثروش خالص'],
    ans: 0,
    why: 'الانتخاب الطبيعي: الأفراد الأكثر ملاءمة للبيئة تبقى وتنقل صفاتها، والأقل ملاءمة يقل عددها مع الأجيال (ص٧٩–٨٢).'
  };

  function mount(root) {
    if (!root) return;
    if (!document.getElementById('azw-21-css')) {
      var st = document.createElement('style'); st.id = 'azw-21-css'; st.textContent = CSS; document.head.appendChild(st);
    }
    root.innerHTML = '';
    var box = h('div', 'azw-21');

    var hd = h('div', 'hd');
    hd.appendChild(h('span', 'tag', 'تفاعل سريع'));
    hd.appendChild(h('span', 'ttl', 'البيئة تختار'));
    box.appendChild(hd);
    box.appendChild(h('div', 'sb', 'غيّر لون البيئة، وبعدين دوس «الجيل التالي» وشوف نسبة الأفراد الملائمين بتزيد إزاي.'));

    var ctl = h('div', 'ctl');
    var lab = h('label');
    lab.appendChild(h('span', null, 'لون البيئة'));
    var out = h('output', null, 'فاتحة');
    lab.appendChild(out);
    var rng = document.createElement('input');
    rng.type = 'range'; rng.min = '0'; rng.max = '100'; rng.step = '1'; rng.value = '20';
    ctl.appendChild(lab); ctl.appendChild(rng);
    box.appendChild(ctl);

    var scene = h('div', 'scene');
    var dots = h('div', 'dots');
    var N = 40, dotsEls = [];
    for (var i = 0; i < N; i++) {
      var d = h('div', 'dot');
      dots.appendChild(d);
      dotsEls.push(d);
    }
    scene.appendChild(dots);
    box.appendChild(scene);

    var bars = h('div', 'bars');
    function barRow(labTxt, color) {
      var row = h('div', 'barrow');
      row.appendChild(h('div', 'lab', labTxt));
      var track = h('div', 'track');
      var fill = h('i');
      fill.style.background = color;
      track.appendChild(fill);
      row.appendChild(track);
      var pct = h('div', 'pct', '٠٪');
      row.appendChild(pct);
      bars.appendChild(row);
      return { fill: fill, pct: pct };
    }
    var rowFit = barRow('الأفراد الملائمون', '#2f7d5d');
    var rowNo = barRow('الأفراد الأقل ملاءمة', '#b4452f');
    box.appendChild(bars);

    var actions = h('div', 'actions');
    var genBtn = h('button', 'gen', 'الجيل التالي');
    var rstBtn = h('button', 'rst', 'من الأول');
    genBtn.type = 'button'; rstBtn.type = 'button';
    actions.appendChild(genBtn); actions.appendChild(rstBtn);
    box.appendChild(actions);

    var note = h('div', 'note', '');
    box.appendChild(note);
    box.appendChild(h('div', 'src', 'المصدر: كتاب العلوم — الثالث الإعدادي — الترم الأول — ص٧٩–٨٢ (الانتخاب الطبيعي).'));

    var gen = 1, fit = 0.5;

    function fmtPct(x) { return Math.round(x * 100) + '٪'; }

    function paint() {
      var dark = parseFloat(rng.value) / 100;
      out.textContent = dark < 0.35 ? 'فاتحة' : dark < 0.7 ? 'متوسطة' : 'غامقة';
      scene.style.background = 'rgb(' + Math.round(245 - 150 * dark) + ',' + Math.round(242 - 145 * dark) + ',' + Math.round(232 - 130 * dark) + ')';
      dotsEls.forEach(function (el, i) {
        var isFit = i < Math.round(N * fit);
        el.style.background = isFit ? '#2f7d5d' : '#b4452f';
        el.style.opacity = isFit ? '1' : String(0.35 + 0.65 * (1 - fit));
      });
      rowFit.fill.style.width = (fit * 100) + '%';
      rowFit.pct.textContent = fmtPct(fit);
      rowNo.fill.style.width = ((1 - fit) * 100) + '%';
      rowNo.pct.textContent = fmtPct(1 - fit);
      note.textContent = 'الجيل ' + gen + ': ' + fmtPct(fit) + ' من الأفراد ملائمون للون البيئة الحالي.';
    }

    genBtn.addEventListener('click', function () {
      if (gen >= 5) return;
      var dark = parseFloat(rng.value) / 100;
      /* الأفراد الملائمون للون البيئة هم الأفتح في البيئة الفاتحة والأغمق في الغامقة */
      var target = 1 - dark;
      fit = fit + (target - fit) * 0.35;
      gen++;
      paint();
      if (gen >= 5) { genBtn.disabled = true; note.textContent = 'بعد ٥ أجيال: ' + fmtPct(fit) + ' ملائمون — الصفة الملائمة زادت في الأجيال.'; }
    });

    rstBtn.addEventListener('click', function () {
      gen = 1; fit = 0.5; genBtn.disabled = false; paint();
    });

    rng.addEventListener('input', function () { gen = 1; fit = 0.5; genBtn.disabled = false; paint(); });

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
        else { b.className = 'opt bad'; b.disabled = true; qf.className = 'qf bad show'; qf.textContent = 'مش الإجابة. شوف الشريط الأحمر بعد ٥ أجيال.'; }
      });
      qw.appendChild(b);
    });
    qw.appendChild(qf);
    box.appendChild(qw);

    root.appendChild(box);
    paint();
  }

  NS.widgets[ID] = { id: ID, lesson: 'science:2:1', lessonTitle: 'الانتخاب الطبيعي والصناعي', title: 'البيئة تختار', mount: mount };
  function auto() {
    var n = document.querySelectorAll('[data-science-widget="' + ID + '"]');
    for (var i = 0; i < n.length; i++) mount(n[i]);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto); else auto();
})();
