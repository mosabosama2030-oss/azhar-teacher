/* =====================================================================
   widget-science-1-2 — ودجت داخل شاشة الدرس
   الدرس: science:1:2 «القوى الكهربية والمغناطيسية» (الوحدة الثانية — ص٥٤–٦٤)
   الفكرة الأساسية: قوة المغناطيس الكهربي تزيد بعدد لفات الملف وبشدة التيار
   وبوجود قلب من الحديد المطاوع.
   الاستخدام: <div data-science-widget="widget-science-1-2"></div>
   المصدر: كتاب العلوم — الثالث الإعدادي — الترم الأول — ص٥٥–٥٨
   ===================================================================== */
(function () {
  'use strict';
  var NS = (window.AzharScience = window.AzharScience || { labs: {}, widgets: {} });
  if (!NS.widgets) NS.widgets = {};
  var ID = 'widget-science-1-2';

  function h(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }

  var CSS = [
    '.azw-12{font-family:"Segoe UI",Tahoma,"Noto Naskh Arabic",serif;direction:rtl;color:#12211b;background:#fff;',
    'border:1px solid #e6e1d3;border-radius:20px;padding:16px;}',
    '.azw-12 *{box-sizing:border-box;}',
    '.azw-12 .hd{display:flex;align-items:center;gap:8px;margin-bottom:4px;flex-wrap:wrap;}',
    '.azw-12 .tag{background:#f7f4ec;border:1px solid #e6e1d3;color:#0c3a2d;font-size:11px;padding:3px 9px;border-radius:999px;}',
    '.azw-12 .ttl{font-weight:700;font-size:15px;color:#0c3a2d;}',
    '.azw-12 .sb{font-size:12px;color:#6c7c74;margin:2px 0 12px;line-height:1.7;}',
    '.azw-12 .ctl{background:#f7f4ec;border:1px solid #e6e1d3;border-radius:14px;padding:10px 12px;}',
    '.azw-12 .ctl label{display:flex;justify-content:space-between;font-size:12.5px;font-weight:700;color:#15523f;margin-bottom:8px;}',
    '.azw-12 .ctl output{color:#c8a53c;font-variant-numeric:tabular-nums;}',
    '.azw-12 input[type=range]{width:100%;accent-color:#15523f;}',
    '.azw-12 .core{display:flex;align-items:center;gap:8px;margin-top:10px;font-size:12.5px;color:#15523f;}',
    '.azw-12 .board{margin-top:12px;background:linear-gradient(180deg,#0b2f25,#0c3a2d);border-radius:14px;padding:14px;',
    'display:flex;align-items:center;justify-content:space-between;gap:14px;min-height:130px;}',
    '.azw-12 .coil{position:relative;width:96px;height:88px;flex:0 0 auto;}',
    '.azw-12 .coil i{position:absolute;left:4px;width:66px;height:16px;border:4px solid #c8a53c;border-radius:50%;background:transparent;opacity:.95;}',
    '.azw-12 .corebar{position:absolute;left:22px;top:6px;bottom:6px;width:12px;border-radius:4px;background:#9aa7a1;transition:background .3s;}',
    '.azw-12 .compass{width:74px;height:74px;border-radius:50%;background:#f7f4ec;border:3px solid rgba(255,255,255,.6);',
    'position:relative;flex:0 0 auto;}',
    '.azw-12 .needle{position:absolute;left:50%;top:50%;width:3px;height:30px;background:#b4452f;border-radius:2px;',
    'transform-origin:50% 100%;transform:translate(-50%,-100%) rotate(0deg);transition:transform .35s;}',
    '.azw-12 .needle:after{content:"";position:absolute;left:0;top:100%;width:3px;height:14px;background:#2f7d5d;border-radius:2px;}',
    '.azw-12 .kv{display:flex;gap:10px;margin-top:12px;flex-wrap:wrap;}',
    '.azw-12 .k{flex:1 1 30%;background:#f7f4ec;border:1px solid #e6e1d3;border-radius:12px;padding:8px;text-align:center;}',
    '.azw-12 .k b{display:block;font-size:15px;color:#0c3a2d;}',
    '.azw-12 .k span{font-size:11px;color:#6c7c74;}',
    '.azw-12 .note{font-size:12px;color:#6c7c74;line-height:1.85;margin-top:10px;}',
    '.azw-12 .q{margin-top:14px;border-top:1px dashed #e6e1d3;padding-top:12px;}',
    '.azw-12 .qt{font-size:13.5px;font-weight:700;line-height:1.7;margin-bottom:9px;}',
    '.azw-12 .opt{display:block;width:100%;text-align:right;border:1px solid #e6e1d3;background:#f7f4ec;border-radius:12px;',
    'padding:9px 11px;margin-bottom:7px;font-size:13px;font-family:inherit;cursor:pointer;color:#12211b;}',
    '.azw-12 .opt:hover{background:#fff;}',
    '.azw-12 .opt.ok{background:#2f7d5d;border-color:#2f7d5d;color:#fff;}',
    '.azw-12 .opt.bad{background:#fbe9e5;border-color:#b4452f;color:#b4452f;}',
    '.azw-12 .qf{display:none;font-size:12.5px;line-height:1.8;border-radius:12px;padding:10px 12px;margin-top:4px;}',
    '.azw-12 .qf.show{display:block;}',
    '.azw-12 .qf.ok{background:#eef7f2;border:1px solid #cbe7d9;color:#1d5b43;}',
    '.azw-12 .qf.bad{background:#fdf1ee;border:1px solid #f2d3cb;color:#8e3a28;}',
    '.azw-12 .src{font-size:11px;color:#6c7c74;margin-top:8px;}'
  ].join('');

  var Q = {
    q: 'إيه اللي يزوّد قوة المغناطيس الكهربي؟',
    opts: ['زيادة عدد لفات الملف', 'تقليل شدة التيار', 'إزالة قلب الحديد المطاوع'],
    ans: 0,
    why: 'قوة المغناطيس الكهربي تزيد بزيادة عدد اللفات، وبزيادة شدة التيار، وبوجود قلب من الحديد المطاوع (ص٥٥–٥٦).'
  };

  function mount(root) {
    if (!root) return;
    if (!document.getElementById('azw-12-css')) {
      var st = document.createElement('style'); st.id = 'azw-12-css'; st.textContent = CSS; document.head.appendChild(st);
    }
    root.innerHTML = '';
    var box = h('div', 'azw-12');

    var hd = h('div', 'hd');
    hd.appendChild(h('span', 'tag', 'تفاعل سريع'));
    hd.appendChild(h('span', 'ttl', 'قوة المغناطيس الكهربي'));
    box.appendChild(hd);
    box.appendChild(h('div', 'sb', 'زوّد لفات الملف أو غيّر القلب الحديدي، وشوف إبرة البوصلة بتتحرك قد إيه.'));

    var ctl = h('div', 'ctl');
    var lab = h('label');
    lab.appendChild(h('span', null, 'عدد لفات الملف'));
    var out = h('output', null, '١٠');
    lab.appendChild(out);
    var rng = document.createElement('input');
    rng.type = 'range'; rng.min = '2'; rng.max = '30'; rng.step = '1'; rng.value = '10';
    ctl.appendChild(lab); ctl.appendChild(rng);

    var coreWrap = h('div', 'core');
    var chk = document.createElement('input');
    chk.type = 'checkbox'; chk.checked = true;
    coreWrap.appendChild(chk);
    coreWrap.appendChild(h('span', null, 'قلب من الحديد المطاوع داخل الملف'));
    ctl.appendChild(coreWrap);
    box.appendChild(ctl);

    var board = h('div', 'board');
    var coil = h('div', 'coil');
    var corebar = h('div', 'corebar');
    coil.appendChild(corebar);
    var turns = [];
    for (var i = 0; i < 14; i++) {
      var w = h('i');
      w.style.top = (2 + i * 5) + 'px';
      turns.push(w);
      coil.appendChild(w);
    }
    var compass = h('div', 'compass');
    var needle = h('div', 'needle');
    compass.appendChild(needle);
    board.appendChild(coil);
    board.appendChild(compass);
    box.appendChild(board);

    var kvs = h('div', 'kv');
    function k(l) { var d = h('div', 'k'); var b = h('b', null, '—'); d.appendChild(b); d.appendChild(h('span', null, l)); kvs.appendChild(d); return b; }
    var kTurns = k('عدد اللفات');
    var kStrength = k('قوة المغناطيس');
    box.appendChild(kvs);

    var note = h('div', 'note', '');
    box.appendChild(note);
    box.appendChild(h('div', 'src', 'المصدر: كتاب العلوم — الثالث الإعدادي — الترم الأول — ص٥٥–٥٦ (المغناطيس الكهربي وعوامله).'));

    function render() {
      var n = parseInt(rng.value, 10);
      var hasCore = chk.checked;
      var strength = (n / 30) * (hasCore ? 1 : 0.45);
      out.textContent = n;
      kTurns.textContent = n;
      kStrength.textContent = strength > 0.66 ? 'قوية' : strength > 0.33 ? 'متوسطة' : 'ضعيفة';

      /* عدد اللفات المرسومة يعكس الشدة */
      var show = Math.max(3, Math.round(n / 30 * 14));
      turns.forEach(function (t, i) { t.style.display = i < show ? 'block' : 'none'; });
      corebar.style.background = hasCore ? '#9aa7a1' : 'transparent';

      var angle = -60 * strength;
      needle.style.transform = 'translate(-50%,-100%) rotate(' + angle + 'deg)';
      note.textContent = hasCore
        ? 'القلب الحديدي المطاوع يزيد قوة المغناطيس الكهربي، وكل ما اللفات تزيد القوة تزيد وانحراف الإبرة يكبر.'
        : 'من غير قلب حديدي القوة تقل كتير، حتى لو عدد اللفات كبير.';
    }

    rng.addEventListener('input', render);
    chk.addEventListener('change', render);

    var qw = h('div', 'q');
    qw.appendChild(h('div', 'qt', Q.q));
    var qf = h('div', 'qf');
    var done = false;
    Q.opts.forEach(function (o, kk) {
      var b = h('button', 'opt', o);
      b.type = 'button';
      b.addEventListener('click', function () {
        if (done) return;
        if (kk === Q.ans) { done = true; b.className = 'opt ok'; qf.className = 'qf ok show'; qf.textContent = 'صح. ' + Q.why; }
        else { b.className = 'opt bad'; b.disabled = true; qf.className = 'qf bad show'; qf.textContent = 'مش الإجابة. جرّب تحرّك شريط اللفات وتشيل القلب في الودجت.'; }
      });
      qw.appendChild(b);
    });
    qw.appendChild(qf);
    box.appendChild(qw);

    root.appendChild(box);
    render();
  }

  NS.widgets[ID] = { id: ID, lesson: 'science:1:2', lessonTitle: 'القوى الكهربية والمغناطيسية', title: 'قوة المغناطيس الكهربي', mount: mount };
  function auto() {
    var n = document.querySelectorAll('[data-science-widget="' + ID + '"]');
    for (var i = 0; i < n.length; i++) mount(n[i]);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto); else auto();
})();
