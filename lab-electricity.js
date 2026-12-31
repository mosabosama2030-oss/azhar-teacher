/* =====================================================================
   معمل العلوم التفاعلي — وحدة الكهربية والمغناطيسية
   ملف مستقل: لا يعتمد على أي مكتبة خارجية، ولا يلمس ملفات المحرك.
   الاستخدام عند الدمج:
     <script src="lab-electricity.js"></script>
     <div data-science-lab="lab-electricity"></div>
   أو: AzharScience.labs['lab-electricity'].mount(el)
   المصدر: كتاب العلوم «اكتشف وتعلم» — الثالث الإعدادي — الترم الأول
   القانونان المستخدمان من نص الكتاب: I = V/R (ص٤٨)، R′ = nR توالي و R′ = R/n توازي (ص٤٩–٥٠)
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
    '.azs-elec{font-family:"Segoe UI",Tahoma,"Noto Naskh Arabic",serif;direction:rtl;color:#12211b;}',
    '.azs-elec *{box-sizing:border-box;}',
    '.azs-elec .card{background:#fff;border:1px solid #e6e1d3;border-radius:20px;padding:16px 16px 14px;margin-bottom:14px;}',
    '.azs-elec h3{margin:0 0 6px;font-size:17px;color:#0c3a2d;}',
    '.azs-elec .sub{font-size:12.5px;color:#6c7c74;line-height:1.8;margin:0;}',
    '.azs-elec .ctrls{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:14px;}',
    '.azs-elec .ctrl{background:#f7f4ec;border:1px solid #e6e1d3;border-radius:14px;padding:10px 12px;}',
    '.azs-elec .ctrl label{display:flex;justify-content:space-between;font-size:12.5px;color:#15523f;font-weight:700;margin-bottom:8px;}',
    '.azs-elec .ctrl output{color:#c8a53c;font-variant-numeric:tabular-nums;}',
    '.azs-elec input[type=range]{width:100%;accent-color:#15523f;}',
    '.azs-elec .modes{display:flex;gap:8px;margin-top:12px;flex-wrap:wrap;}',
    '.azs-elec .mode{flex:1 1 auto;border:1px solid #e6e1d3;background:#f7f4ec;color:#0c3a2d;border-radius:12px;',
    'padding:8px 10px;font-size:12.5px;font-family:inherit;cursor:pointer;}',
    '.azs-elec .mode.on{background:#0c3a2d;color:#fff;border-color:#0c3a2d;}',
    '.azs-elec .stage{margin-top:12px;background:linear-gradient(180deg,#0b2f25,#0c3a2d);border-radius:16px;overflow:hidden;}',
    '.azs-elec canvas{display:block;width:100%;height:190px;direction:ltr;}',
    '.azs-elec .read{display:flex;gap:10px;margin-top:12px;flex-wrap:wrap;}',
    '.azs-elec .kv{flex:1 1 30%;background:#f7f4ec;border:1px solid #e6e1d3;border-radius:12px;padding:8px 10px;text-align:center;}',
    '.azs-elec .kv b{display:block;font-size:17px;color:#0c3a2d;font-variant-numeric:tabular-nums;}',
    '.azs-elec .kv span{font-size:11px;color:#6c7c74;}',
    '.azs-elec .note{font-size:12px;color:#6c7c74;margin-top:10px;line-height:1.8;}',
    '.azs-elec .ex{margin-top:6px;}',
    '.azs-elec .ex .q{font-size:13.5px;font-weight:700;line-height:1.8;margin-bottom:9px;}',
    '.azs-elec .opt{display:block;width:100%;text-align:right;border:1px solid #e6e1d3;background:#f7f4ec;border-radius:12px;',
    'padding:9px 11px;margin-bottom:7px;font-size:13px;font-family:inherit;cursor:pointer;color:#12211b;}',
    '.azs-elec .opt:hover{background:#fff;}',
    '.azs-elec .opt.ok{background:#2f7d5d;border-color:#2f7d5d;color:#fff;}',
    '.azs-elec .opt.bad{background:#fbe9e5;border-color:#b4452f;color:#b4452f;}',
    '.azs-elec .fb{display:none;font-size:12.5px;line-height:1.8;border-radius:12px;padding:10px 12px;margin-top:4px;}',
    '.azs-elec .fb.show{display:block;}',
    '.azs-elec .fb.ok{background:#eef7f2;border:1px solid #cbe7d9;color:#1d5b43;}',
    '.azs-elec .fb.bad{background:#fdf1ee;border:1px solid #f2d3cb;color:#8e3a28;}',
    '.azs-elec .exnav{display:flex;justify-content:space-between;align-items:center;margin-top:10px;}',
    '.azs-elec .exnav button{background:#0c3a2d;color:#fff;border:0;border-radius:12px;padding:8px 14px;font-size:12.5px;font-family:inherit;cursor:pointer;}',
    '.azs-elec .exnav button[disabled]{opacity:.4;cursor:default;}',
    '.azs-elec .prog{font-size:12px;color:#6c7c74;}',
    '.azs-elec .src{font-size:11px;color:#6c7c74;margin-top:8px;}'
  ].join('');

  var EX = [
    { q: 'جهد ٦ فولت ومقاومة ٢ أوم: ما شدة التيار؟',
      opts: ['٣ أمبير', '١٢ أمبير', '٤ أمبير'], ans: 0,
      why: 'I = V/R = ٦ ÷ ٢ = ٣ أمبير (الكتاب ص٤٨).' },
    { q: 'لو زوّدت المقاومة والجهد ثابت، التيار يعمل إيه؟',
      opts: ['يزيد', 'يقل', 'يفضل زي ما هو'], ans: 1,
      why: 'التيار يتناسب عكسيًا مع المقاومة: مقاومة أكبر = تيار أقل (ص٤٨).' },
    { q: 'مقاومتان متساويتان ٣ أوم موصلتان على التوالي: المقاومة المكافئة؟',
      opts: ['١٫٥ أوم', '٦ أوم', '٣ أوم'], ans: 1,
      why: 'في التوالي R′ = nR = ٢ × ٣ = ٦ أوم (ص٤٩).' },
    { q: 'ونفس المقاومتين على التوازي: المقاومة المكافئة؟',
      opts: ['١٫٥ أوم', '٦ أوم', '٤٫٥ أوم'], ans: 0,
      why: 'في التوازي R′ = R/n = ٣ ÷ ٢ = ١٫٥ أوم (ص٥٠).' }
  ];

  function mount(root) {
    if (!root) return;
    if (!document.getElementById('azs-elec-css')) {
      var st = document.createElement('style');
      st.id = 'azs-elec-css';
      st.textContent = CSS;
      document.head.appendChild(st);
    }
    root.innerHTML = '';

    var box = h('div', 'azs-elec');

    /* ------------------------------- البطاقة ------------------------------- */
    var card = h('div', 'card');
    card.appendChild(h('h3', null, 'معمل الكهربية: الجهد والمقاومة والتيار'));
    card.appendChild(h('p', 'sub',
      'حرّك الجهد والمقاومة وشوف أثرها على شدة التيار وإضاءة المصباح في الدائرة. القانون من الكتاب: I = V ÷ R.'));

    var ctrls = h('div', 'ctrls');

    var c1 = h('div', 'ctrl');
    var l1 = h('label');
    l1.appendChild(h('span', null, 'الجهد V'));
    var o1 = h('output', null, '٦ فولت');
    l1.appendChild(o1);
    var vIn = document.createElement('input');
    vIn.type = 'range'; vIn.min = '1'; vIn.max = '12'; vIn.step = '1'; vIn.value = '6';
    c1.appendChild(l1); c1.appendChild(vIn);

    var c2 = h('div', 'ctrl');
    var l2 = h('label');
    l2.appendChild(h('span', null, 'المقاومة R'));
    var o2 = h('output', null, '٢ أوم');
    l2.appendChild(o2);
    var rIn = document.createElement('input');
    rIn.type = 'range'; rIn.min = '1'; rIn.max = '10'; rIn.step = '1'; rIn.value = '2';
    c2.appendChild(l2); c2.appendChild(rIn);

    ctrls.appendChild(c1); ctrls.appendChild(c2);
    card.appendChild(ctrls);

    var modes = h('div', 'modes');
    var modeNames = [['one', 'مقاومة واحدة'], ['series', 'مقاومتان على التوالي'], ['parallel', 'مقاومتان على التوازي']];
    var mode = 'one', modeBtns = [];
    modeNames.forEach(function (m) {
      var b = h('button', 'mode' + (m[0] === 'one' ? ' on' : ''), m[1]);
      b.type = 'button';
      b.addEventListener('click', function () {
        mode = m[0];
        modeBtns.forEach(function (x) { x.className = 'mode'; });
        b.className = 'mode on';
        update();
      });
      modeBtns.push(b);
      modes.appendChild(b);
    });
    card.appendChild(modes);

    var stage = h('div', 'stage');
    var cv = document.createElement('canvas');
    stage.appendChild(cv);
    card.appendChild(stage);
    var ctx = cv.getContext('2d');

    var read = h('div', 'read');
    function kv(label) {
      var d = h('div', 'kv');
      var b = h('b', null, '—');
      d.appendChild(b);
      d.appendChild(h('span', null, label));
      read.appendChild(d);
      return b;
    }
    var kV = kv('الجهد (فولت)');
    var kR = kv('المقاومة الكلية (أوم)');
    var kI = kv('شدة التيار (أمبير)');
    card.appendChild(read);
    var note = h('div', 'note', '');
    card.appendChild(note);
    card.appendChild(h('div', 'src', 'المصدر: كتاب العلوم — الثالث الإعدادي — الترم الأول — ص٤٨ (قانون أوم) وص٤٩–٥٠ (التوالي والتوازي).'));

    box.appendChild(card);

    /* ------------------------------ التمارين ------------------------------ */
    var exCard = h('div', 'card');
    exCard.appendChild(h('h3', null, 'تدريبات سريعة'));
    var exWrap = h('div', 'ex');
    exCard.appendChild(exWrap);
    box.appendChild(exCard);

    root.appendChild(box);

    /* ------------------------------ الحسابات ------------------------------ */
    var W = 0, H = 190, t = 0, raf = null;

    function fit() {
      var r = cv.getBoundingClientRect();
      var dpr = window.devicePixelRatio || 1;
      W = Math.max(240, r.width);
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function vals() {
      var v = parseFloat(vIn.value), r = parseFloat(rIn.value);
      var rt = mode === 'series' ? r * 2 : mode === 'parallel' ? r / 2 : r;
      return { v: v, r: r, rt: rt, i: v / rt };
    }

    function fmt(n) {
      return (Math.round(n * 100) / 100).toString().replace('.', '٫');
    }

    function update() {
      var s = vals();
      o1.textContent = fmt(s.v) + ' فولت';
      o2.textContent = fmt(s.r) + ' أوم';
      kV.textContent = fmt(s.v);
      kR.textContent = fmt(s.rt);
      kI.textContent = fmt(s.i);
      note.textContent = mode === 'series'
        ? 'على التوالي: R′ = nR = ٢ × ' + fmt(s.r) + ' = ' + fmt(s.rt) + ' أوم، والتيار I = ' + fmt(s.v) + ' ÷ ' + fmt(s.rt) + ' = ' + fmt(s.i) + ' أمبير.'
        : mode === 'parallel'
          ? 'على التوازي: R′ = R ÷ n = ' + fmt(s.r) + ' ÷ ٢ = ' + fmt(s.rt) + ' أوم، والتيار I = ' + fmt(s.v) + ' ÷ ' + fmt(s.rt) + ' = ' + fmt(s.i) + ' أمبير.'
          : 'مقاومة واحدة: I = V ÷ R = ' + fmt(s.v) + ' ÷ ' + fmt(s.r) + ' = ' + fmt(s.i) + ' أمبير.';
    }

    /* ------------------------------- الرسم ------------------------------- */
    function loop() {
      raf = requestAnimationFrame(loop);
      t += 0.02;
      draw();
    }

    function draw() {
      var s = vals();
      ctx.clearRect(0, 0, W, H);
      ctx.direction = 'ltr';
      var pad = 34, L = pad, R = W - pad, T = 46, B = H - 34;

      /* أسلاك الدائرة */
      ctx.strokeStyle = 'rgba(255,255,255,.55)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(L, B); ctx.lineTo(L, T); ctx.lineTo(R, T); ctx.lineTo(R, B); ctx.lineTo(L, B);
      ctx.stroke();

      /* البطارية */
      ctx.fillStyle = '#efdca6';
      ctx.fillRect(L - 9, T + 44, 18, 30);
      ctx.fillStyle = '#0c3a2d';
      ctx.font = '700 12px "Segoe UI",Tahoma,sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('+', L, T + 40);
      ctx.fillText('−', L, T + 88);
      ctx.fillStyle = '#efdca6';
      ctx.font = '600 11px "Segoe UI",Tahoma,sans-serif';
      ctx.fillText(fmt(s.v) + ' V', L - 2, T + 20);

      /* المقاومة على الضلع العلوي */
      var bx = W / 2 - 34, by = T - 12;
      ctx.fillStyle = 'rgba(200,165,60,.95)';
      ctx.fillRect(bx, by, 68, 24);
      ctx.fillStyle = '#0c3a2d';
      ctx.font = '700 12px "Segoe UI",Tahoma,sans-serif';
      ctx.fillText(fmt(s.rt) + ' Ω', W / 2, by + 17);

      /* المصباح */
      var cx = R, cy = (T + B) / 2;
      var bright = Math.max(0, Math.min(1, s.i / 6));
      var g = ctx.createRadialGradient(cx, cy, 2, cx, cy, 46);
      g.addColorStop(0, 'rgba(255,236,160,' + (0.25 + 0.75 * bright) + ')');
      g.addColorStop(1, 'rgba(255,236,160,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(cx, cy, 46, 0, 6.2832); ctx.fill();
      ctx.beginPath();
      ctx.fillStyle = bright > 0.06 ? 'rgba(255,236,160,' + (0.35 + 0.65 * bright) + ')' : 'rgba(255,255,255,.12)';
      ctx.arc(cx, cy, 14, 0, 6.2832); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(cx, cy, 14, 0, 6.2832); ctx.stroke();

      /* الإلكترونات المتحركة */
      var speed = 0.05 + Math.min(0.5, s.i * 0.06);
      var per = 2 * ((R - L) + (B - T));
      var count = 14;
      for (var k = 0; k < count; k++) {
        var u = ((t * speed * 60) + k * (per / count)) % per;
        var p = pointOnRect(u, L, T, R, B);
        ctx.beginPath();
        ctx.fillStyle = 'rgba(159,230,200,.9)';
        ctx.arc(p.x, p.y, 3, 0, 6.2832);
        ctx.fill();
      }

      /* قراءة الأميتر */
      ctx.textAlign = 'right';
      ctx.fillStyle = '#cfe6dc';
      ctx.font = '600 12px "Segoe UI",Tahoma,sans-serif';
      ctx.fillText('A = ' + fmt(s.i) + ' A', R - 6, B + 22);
      ctx.textAlign = 'left';
      ctx.fillText('I = V ÷ R', 8, B + 22);
    }

    function pointOnRect(u, L, T, R, B) {
      var w = R - L, hh = B - T, p = 2 * (w + hh);
      u = ((u % p) + p) % p;
      if (u < w) return { x: L + u, y: T };
      u -= w;
      if (u < hh) return { x: R, y: T + u };
      u -= hh;
      if (u < w) return { x: R - u, y: B };
      u -= w;
      return { x: L, y: B - u };
    }

    vIn.addEventListener('input', update);
    rIn.addEventListener('input', update);
    window.addEventListener('resize', function () { fit(); draw(); });

    /* ------------------------------ التمارين ------------------------------ */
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
            fb.textContent = 'مش الإجابة. جرّب تاني أو بص على القانون في البطاقة اللي فوق.';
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

    fit(); update(); draw(); loop(); renderEx();
  }

  NS.labs['lab-electricity'] = {
    id: 'lab-electricity',
    title: 'معمل الكهربية والمغناطيسية',
    unit: 'الوحدة الثانية — الكهربية والمغناطيسية',
    mount: mount
  };

  function auto() {
    var nodes = document.querySelectorAll('[data-science-lab="lab-electricity"]');
    for (var i = 0; i < nodes.length; i++) mount(nodes[i]);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto);
  else auto();
})();
