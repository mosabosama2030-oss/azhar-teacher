/* =====================================================================
   widget-science-1-1 — ودجت داخل شاشة الدرس
   الدرس: science:1:1 «الدوائر الكهربية» (الوحدة الثانية — ص٤٦–٥٣)
   الفكرة الأساسية: طريقة توصيل المقاومات تغيّر المقاومة الكلية وشدة التيار.
   الاستخدام: <div data-science-widget="widget-science-1-1"></div>
   المصدر: كتاب العلوم — الثالث الإعدادي — الترم الأول — ص٤٨–٥٠
   ===================================================================== */
(function () {
  'use strict';
  var NS = (window.AzharScience = window.AzharScience || { labs: {}, widgets: {} });
  if (!NS.widgets) NS.widgets = {};
  var ID = 'widget-science-1-1';

  function h(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }

  var CSS = [
    '.azw-11{font-family:"Segoe UI",Tahoma,"Noto Naskh Arabic",serif;direction:rtl;color:#12211b;background:#fff;',
    'border:1px solid #e6e1d3;border-radius:20px;padding:16px;}',
    '.azw-11 *{box-sizing:border-box;}',
    '.azw-11 .hd{display:flex;align-items:center;gap:8px;margin-bottom:4px;flex-wrap:wrap;}',
    '.azw-11 .tag{background:#f7f4ec;border:1px solid #e6e1d3;color:#0c3a2d;font-size:11px;padding:3px 9px;border-radius:999px;}',
    '.azw-11 .ttl{font-weight:700;font-size:15px;color:#0c3a2d;}',
    '.azw-11 .sb{font-size:12px;color:#6c7c74;margin:2px 0 12px;line-height:1.7;}',
    '.azw-11 .switch{display:flex;gap:8px;margin-bottom:12px;}',
    '.azw-11 .sw{flex:1;border:1px solid #e6e1d3;background:#f7f4ec;color:#0c3a2d;border-radius:12px;padding:9px;',
    'font-size:12.5px;font-family:inherit;cursor:pointer;}',
    '.azw-11 .sw.on{background:#0c3a2d;color:#fff;border-color:#0c3a2d;}',
    '.azw-11 .board{background:linear-gradient(180deg,#0b2f25,#0c3a2d);border-radius:14px;padding:16px 12px;',
    'display:flex;align-items:center;justify-content:center;gap:26px;min-height:120px;}',
    '.azw-11 .lamp{width:44px;height:44px;border-radius:50%;background:#1a3d31;border:2px solid rgba(255,255,255,.35);',
    'display:flex;align-items:center;justify-content:center;transition:box-shadow .3s,background .3s;}',
    '.azw-11 .lamp i{display:block;width:18px;height:18px;border-radius:50%;background:#cfe6dc;transition:background .3s;}',
    '.azw-11 .wire{flex:1;height:3px;background:rgba(255,255,255,.4);border-radius:2px;max-width:70px;}',
    '.azw-11 .nums{display:flex;gap:10px;margin-top:12px;flex-wrap:wrap;}',
    '.azw-11 .kv{flex:1 1 30%;background:#f7f4ec;border:1px solid #e6e1d3;border-radius:12px;padding:8px;text-align:center;}',
    '.azw-11 .kv b{display:block;font-size:16px;color:#0c3a2d;font-variant-numeric:tabular-nums;}',
    '.azw-11 .kv span{font-size:11px;color:#6c7c74;}',
    '.azw-11 .note{font-size:12px;color:#6c7c74;line-height:1.85;margin-top:10px;}',
    '.azw-11 .q{margin-top:14px;border-top:1px dashed #e6e1d3;padding-top:12px;}',
    '.azw-11 .qt{font-size:13.5px;font-weight:700;line-height:1.7;margin-bottom:9px;}',
    '.azw-11 .opt{display:block;width:100%;text-align:right;border:1px solid #e6e1d3;background:#f7f4ec;border-radius:12px;',
    'padding:9px 11px;margin-bottom:7px;font-size:13px;font-family:inherit;cursor:pointer;color:#12211b;}',
    '.azw-11 .opt:hover{background:#fff;}',
    '.azw-11 .opt.ok{background:#2f7d5d;border-color:#2f7d5d;color:#fff;}',
    '.azw-11 .opt.bad{background:#fbe9e5;border-color:#b4452f;color:#b4452f;}',
    '.azw-11 .qf{display:none;font-size:12.5px;line-height:1.8;border-radius:12px;padding:10px 12px;margin-top:4px;}',
    '.azw-11 .qf.show{display:block;}',
    '.azw-11 .qf.ok{background:#eef7f2;border:1px solid #cbe7d9;color:#1d5b43;}',
    '.azw-11 .qf.bad{background:#fdf1ee;border:1px solid #f2d3cb;color:#8e3a28;}',
    '.azw-11 .src{font-size:11px;color:#6c7c74;margin-top:8px;}'
  ].join('');

  var Q = {
    q: 'مقاومتان متساويتان على التوازي بدلًا من التوالي: شدة التيار في الدائرة؟',
    opts: ['تقل', 'تزيد', 'تفضل زي ما هي'],
    ans: 1,
    why: 'المقاومة المكافئة على التوازي R/n أصغر من nR، فالمقاومة تقل والتيار يزيد لأن I = V/R (ص٤٩–٥٠).'
  };

  function mount(root) {
    if (!root) return;
    if (!document.getElementById('azw-11-css')) {
      var st = document.createElement('style'); st.id = 'azw-11-css'; st.textContent = CSS; document.head.appendChild(st);
    }
    root.innerHTML = '';
    var box = h('div', 'azw-11');

    var hd = h('div', 'hd');
    hd.appendChild(h('span', 'tag', 'تفاعل سريع'));
    hd.appendChild(h('span', 'ttl', 'توالي ولا توازي؟'));
    box.appendChild(hd);
    box.appendChild(h('div', 'sb', 'بدّل طريقة التوصيل وشوف المقاومة الكلية وإضاءة المصباحين. الجهد ثابت ٦ فولت، وكل مقاومة ٣ أوم.'));

    var sw = h('div', 'switch');
    var bSer = h('button', 'sw on', 'على التوالي');
    var bPar = h('button', 'sw', 'على التوازي');
    bSer.type = 'button'; bPar.type = 'button';
    sw.appendChild(bSer); sw.appendChild(bPar);
    box.appendChild(sw);

    var board = h('div', 'board');
    var lamp1 = h('div', 'lamp'); lamp1.appendChild(h('i'));
    var wire1 = h('div', 'wire');
    var lamp2 = h('div', 'lamp'); lamp2.appendChild(h('i'));
    board.appendChild(lamp1); board.appendChild(wire1); board.appendChild(lamp2);
    box.appendChild(board);

    var nums = h('div', 'nums');
    function kv(l) {
      var d = h('div', 'kv'); var b = h('b', null, '—'); d.appendChild(b); d.appendChild(h('span', null, l)); nums.appendChild(d); return b;
    }
    var kR = kv('المقاومة الكلية (أوم)');
    var kI = kv('شدة التيار (أمبير)');
    var kL = kv('إضاءة المصباح');
    box.appendChild(nums);

    var note = h('div', 'note', '');
    box.appendChild(note);
    box.appendChild(h('div', 'src', 'المصدر: كتاب العلوم — الثالث الإعدادي — الترم الأول — ص٤٩–٥٠.'));

    var mode = 'series';
    function fmt(n) { return (Math.round(n * 100) / 100).toString().replace('.', '٫'); }

    function render() {
      var R = 3, V = 6;
      var Rt = mode === 'series' ? 2 * R : R / 2;
      var I = V / Rt;
      kR.textContent = fmt(Rt);
      kI.textContent = fmt(I);
      var bright = Math.max(0, Math.min(1, I / 4));
      kL.textContent = bright > 0.6 ? 'قوية' : bright > 0.25 ? 'متوسطة' : 'ضعيفة';
      [lamp1, lamp2].forEach(function (l) {
        l.style.boxShadow = '0 0 ' + (10 + 30 * bright) + 'px rgba(255,236,160,' + (0.25 + 0.6 * bright) + ')';
        l.firstChild.style.background = 'rgba(255,236,160,' + (0.25 + 0.75 * bright) + ')';
      });
      note.textContent = mode === 'series'
        ? 'توالي: R′ = nR = ٢ × ٣ = ٦ أوم، والتيار I = ٦ ÷ ٦ = ١ أمبير، فالمصباحان يضيئان ضعيفًا.'
        : 'توازي: R′ = R ÷ n = ٣ ÷ ٢ = ١٫٥ أوم، والتيار I = ٦ ÷ ١٫٥ = ٤ أمبير، فالإضاءة أقوى.';
    }

    bSer.addEventListener('click', function () { mode = 'series'; bSer.className = 'sw on'; bPar.className = 'sw'; render(); });
    bPar.addEventListener('click', function () { mode = 'parallel'; bPar.className = 'sw on'; bSer.className = 'sw'; render(); });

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
        else { b.className = 'opt bad'; b.disabled = true; qf.className = 'qf bad show'; qf.textContent = 'مش الإجابة. جرّب تبديل التوصيل في الودجت وشوف الأرقام.'; }
      });
      qw.appendChild(b);
    });
    qw.appendChild(qf);
    box.appendChild(qw);

    root.appendChild(box);
    render();
  }

  NS.widgets[ID] = { id: ID, lesson: 'science:1:1', lessonTitle: 'الدوائر الكهربية', title: 'توالي ولا توازي؟', mount: mount };
  function auto() {
    var n = document.querySelectorAll('[data-science-widget="' + ID + '"]');
    for (var i = 0; i < n.length; i++) mount(n[i]);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto); else auto();
})();
