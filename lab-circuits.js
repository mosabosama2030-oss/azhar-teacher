/* =====================================================================
   معمل العلوم التفاعلي — وحدة الدوائر الكهربية
   ملف مستقل: لا يعتمد على أي مكتبة خارجية، ولا يلمس ملفات المحرك.
   الاستخدام عند الدمج:
     <script src="lab-circuits.js"></script>
     <div data-science-lab="lab-circuits"></div>
   أو: AzharScience.labs['lab-circuits'].mount(el)
   المصدر: كتاب العلوم — الثالث الإعدادي — الترم الأول — ص٤٦–٥٣
     ص٤٧ : قانون أوم I = V ÷ R
     ص٤٨ : المقاومة من الميل، ومثال ٦ ڤولت على ٢ أوم = ٣ أمبير
     ص٤٩ : التوالي (R′ = N × R) والتوازي (R′ = R ÷ N)
     ص٥٠ : مثال ٣ مقاومات ٢ أوم مع ١٢ ڤولت، والقدرة الكهربية
     ص٥١ : الطاقة والتكلفة (الوات ÷ ١٠٠٠ × الساعات × سعر الكيلووات.ساعة)
     ص٥٢ : التحميل الزائد وجفاف اليدين
   كل رقم هنا محسوب من قوانين الكتاب نفسه.
   ===================================================================== */
(function () {
  'use strict';
  var NS = (window.AzharScience = window.AzharScience || { labs: {}, widgets: {} });
  if (!NS.labs) NS.labs = {};

  var STORE = 'azs-lab-circuits:v1';

  function h(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }
  function ar(n) {
    var d = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
    return String(n).replace(/\d/g, function (x) { return d[+x]; });
  }
  function fmt(x) {
    if (!isFinite(x)) return '—';
    var r = Math.round(x * 100) / 100;
    return ar(String(r).replace('.', '٫'));
  }

  var CSS = [
    '.azs-cir{font-family:"Segoe UI",Tahoma,"Noto Naskh Arabic",serif;direction:rtl;color:#12211b;}',
    '.azs-cir *{box-sizing:border-box;}',
    '.azs-cir .card{background:#fff;border:1px solid #e6e1d3;border-radius:20px;padding:16px;margin-bottom:14px;}',
    '.azs-cir h3{margin:0 0 6px;font-size:17px;color:#0c3a2d;}',
    '.azs-cir .sub{font-size:12.5px;color:#6c7c74;line-height:1.8;margin:0;}',
    '.azs-cir .pg{font-size:11px;color:#a5831f;border:1px solid #e6d29a;background:#fdf6e3;border-radius:999px;padding:1px 7px;white-space:nowrap;}',
    '.azs-cir .ltr{direction:ltr;unicode-bidi:isolate;display:inline-block;}',
    '.azs-cir .modes{display:flex;gap:8px;margin-top:14px;flex-wrap:wrap;}',
    '.azs-cir .mode{flex:1 1 40%;border:1px solid #e6e1d3;background:#f7f4ec;color:#0c3a2d;border-radius:12px;',
    'padding:9px 10px;font-size:12.5px;font-family:inherit;cursor:pointer;}',
    '.azs-cir .mode.on{background:#0c3a2d;color:#fff;border-color:#0c3a2d;}',
    '.azs-cir .ctrls{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:12px;}',
    '.azs-cir .ctrl{background:#f7f4ec;border:1px solid #e6e1d3;border-radius:14px;padding:10px 12px;}',
    '.azs-cir .ctrl label{display:flex;justify-content:space-between;gap:8px;font-size:12.5px;font-weight:700;color:#15523f;margin-bottom:8px;}',
    '.azs-cir .ctrl output{color:#c8a53c;font-variant-numeric:tabular-nums;}',
    '.azs-cir input[type=range]{width:100%;accent-color:#15523f;}',
    '.azs-cir .stage{margin-top:14px;background:linear-gradient(180deg,#0b2f25,#0c3a2d);border-radius:16px;padding:6px;overflow:hidden;}',
    '.azs-cir svg{display:block;width:100%;height:auto;}',
    '.azs-cir .read{display:flex;gap:10px;margin-top:12px;flex-wrap:wrap;}',
    '.azs-cir .kv{flex:1 1 28%;background:#f7f4ec;border:1px solid #e6e1d3;border-radius:12px;padding:9px 10px;text-align:center;}',
    '.azs-cir .kv b{display:block;font-size:16px;color:#0c3a2d;font-variant-numeric:tabular-nums;}',
    '.azs-cir .kv span{font-size:11px;color:#6c7c74;}',
    '.azs-cir .law{margin-top:12px;background:#eef7f2;border:1px solid #cbe7d9;border-radius:12px;padding:10px 12px;',
    'font-size:13px;color:#1d5b43;line-height:1.9;}',
    '.azs-cir .law b{direction:ltr;display:inline-block;font-family:"Courier New",monospace;}',
    '.azs-cir .note{font-size:11.5px;color:#6c7c74;margin-top:10px;line-height:1.8;}',
    '.azs-cir .btn{background:#0c3a2d;color:#fff;border:0;border-radius:12px;padding:9px 15px;font-size:12.5px;font-family:inherit;cursor:pointer;}',
    '.azs-cir .q{font-size:13.5px;font-weight:700;line-height:1.8;margin-bottom:9px;}',
    '.azs-cir .opt{display:block;width:100%;text-align:right;border:1px solid #e6e1d3;background:#f7f4ec;border-radius:12px;',
    'padding:9px 11px;margin-bottom:7px;font-size:13px;font-family:inherit;cursor:pointer;color:#12211b;}',
    '.azs-cir .opt:hover{background:#fff;}',
    '.azs-cir .opt.ok{background:#2f7d5d;border-color:#2f7d5d;color:#fff;}',
    '.azs-cir .opt.bad{background:#fbe9e5;border-color:#b4452f;color:#b4452f;}',
    '.azs-cir .fb{display:none;font-size:12.5px;line-height:1.8;border-radius:12px;padding:10px 12px;margin-top:4px;}',
    '.azs-cir .fb.show{display:block;}',
    '.azs-cir .fb.ok{background:#eef7f2;border:1px solid #cbe7d9;color:#1d5b43;}',
    '.azs-cir .fb.bad{background:#fdf1ee;border:1px solid #f2d3cb;color:#8e3a28;}',
    '.azs-cir .exnav{display:flex;justify-content:space-between;align-items:center;margin-top:10px;gap:10px;}',
    '.azs-cir .prog{font-size:12px;color:#6c7c74;}',
    '.azs-cir .src{font-size:11px;color:#6c7c74;margin-top:8px;line-height:1.7;}',
    '.azs-cir .cost{display:grid;grid-template-columns:1fr;gap:10px;margin-top:12px;}',
    '.azs-cir .figs{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px;}',
    '.azs-cir figure{margin:0;background:#f7f4ec;border:1px solid #e6e1d3;border-radius:14px;overflow:hidden;}',
    '.azs-cir figure img{display:block;width:100%;height:132px;object-fit:contain;background:#fff;}',
    '.azs-cir figcaption{font-size:11px;color:#6c7c74;padding:7px 9px;line-height:1.6;}',
    '@media (max-width:430px){.azs-cir .figs{grid-template-columns:1fr 1fr;}}',
    '.azs-cir .row{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:12px;}',
    '.azs-cir .tray{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px;}',
    '.azs-cir .part{display:flex;align-items:center;gap:7px;border:1px solid #e6e1d3;background:#f7f4ec;color:#0c3a2d;',
    'border-radius:12px;padding:8px 11px;font-size:12.5px;font-family:inherit;cursor:pointer;}',
    '.azs-cir .part.sel{background:#0c3a2d;color:#fff;border-color:#0c3a2d;}',
    '.azs-cir .part.used{opacity:.35;pointer-events:none;}',
    '.azs-cir .part svg{width:22px;height:22px;flex:0 0 22px;}',
    '.azs-cir .slots{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:14px;}',
    '.azs-cir .slot{min-height:64px;border:2px dashed #cfc7b2;border-radius:12px;background:#fbfaf4;display:flex;',
    'flex-direction:column;align-items:center;justify-content:center;gap:3px;font-size:11px;color:#8b9089;cursor:pointer;padding:5px;text-align:center;}',
    '.azs-cir .slot b{font-size:11.5px;color:#0c3a2d;}',
    '.azs-cir .slot.over{border-color:#c8a53c;background:#fdf6e3;}',
    '.azs-cir .slot.ok{border-style:solid;border-color:#2f7d5d;background:#eef7f2;color:#1d5b43;}',
    '.azs-cir .slot.no{border-style:solid;border-color:#b4452f;background:#fdf1ee;color:#8e3a28;}',
    '.azs-cir .msg{margin-top:12px;font-size:12.5px;line-height:1.8;border-radius:12px;padding:10px 12px;background:#f7f4ec;border:1px solid #e6e1d3;color:#4b5a53;}',
    '.azs-cir .msg.ok{background:#eef7f2;border-color:#cbe7d9;color:#1d5b43;}',
    '.azs-cir .msg.no{background:#fdf1ee;border-color:#f2d3cb;color:#8e3a28;}',
    '.azs-cir .lamp{flex:1 1 28%;background:#f7f4ec;border:1px solid #e6e1d3;border-radius:12px;padding:9px 10px;text-align:center;}',
    '@media (max-width:430px){.azs-cir .ctrls{grid-template-columns:1fr;}}'
  ].join('');

  var EX = [
    { q: 'سلك مقاومته ٢ أوم، وفرق الجهد بين طرفيه ٦ ڤولت. شدة التيار المار فيه كام؟',
      opts: ['١٢ أمبير', '٣ أمبير', '٨ أمبير'], ans: 1,
      why: 'من قانون أوم: التيار = فرق الجهد ÷ المقاومة = ٦ ÷ ٢ = ٣ أمبير (ص٤٨).' },
    { q: '٣ مقاومات متماثلة كل واحدة ٢ أوم على التوالي مع مصدر ١٢ ڤولت. شدة التيار كام؟',
      opts: ['٦ أمبير', '٢ أمبير', '٣ أمبير'], ans: 1,
      why: 'المقاومة المكافئة = ٣ × ٢ = ٦ أوم، والتيار = ١٢ ÷ ٦ = ٢ أمبير (ص٥٠).' },
    { q: 'في التوصيل على التوازي للمقاومات المتماثلة، إيه اللي بيتساوى؟',
      opts: ['فرق الجهد عبر كل مقاومة', 'شدة التيار في كل مقاومة', 'المقاومة المكافئة والواحدة'], ans: 0,
      why: 'التوازي مسارات متفرعة، فرق الجهد بيتساوى عبر كل مقاومة، والتيار بيتوزع، والمقاومة المكافئة أقل من الواحدة (ص٤٩).' },
    { q: 'مصباح ليد مكتوب عليه ٩ وات. معنى كده إيه؟',
      opts: ['بيستهلك ٩ جول في الساعة', 'بيستهلك ٩ جول في الثانية', 'طوله ٩ سم'], ans: 1,
      why: 'الوات = جول لكل ثانية، فـ٩ وات يعني ٩ جول من الطاقة الكهربية في الثانية الواحدة (ص٥٠).' },
    { q: 'ليه بنأكد إن إيدينا والأسلاك جافة قبل غلق الدائرة؟',
      opts: ['لأن الماء يزوّد المقاومة', 'لأن ماء الصنبور موصل للكهربا فبيسبب الصعق', 'لأن الماء يضعّف التيار'], ans: 1,
      why: 'الكتاب (ص٥٢): ماء الصنبور موصل للكهرباء، فبيسبب الصعق، ولازم الجفاف قبل غلق الدائرة.' }
  ];

  function readStore() {
    var s = { v: 1, ok: 0 };
    try {
      var raw = localStorage.getItem(STORE);
      if (!raw) return s;
      var p = JSON.parse(raw);
      if (!p || typeof p !== 'object' || p.v !== 1) return s;
      var ok = parseInt(p.ok, 10);
      if (isFinite(ok) && ok >= 0) s.ok = Math.min(ok, EX.length);
    } catch (e) { }
    return s;
  }
  function writeStore(s) {
    try { localStorage.setItem(STORE, JSON.stringify({ v: 1, ok: s.ok })); } catch (e) { }
  }

  function mount(root) {
    if (!root) return;
    if (!document.getElementById('azs-cir-css')) {
      var st = document.createElement('style');
      st.id = 'azs-cir-css';
      st.textContent = CSS;
      document.head.appendChild(st);
    }
    root.innerHTML = '';
    var store = readStore();
    var box = h('div', 'azs-cir');

    /* ------------------------ ٠) ركّب الدائرة بإيدك ------------------------ */
    var c0 = h('div', 'card');
    c0.appendChild(h('h3', null, 'ركّب الدائرة بإيدك'));
    c0.appendChild(h('p', 'sub',
      'عندك مصدر ومفتاح ومقاومة ومصباح. اختار القطعة وحطها في مكانها الصح، ولما الدائرة تقفل شوف اللمعان والتيار. ابدأ بالمصدر.'));

    var tray = h('div', 'tray');
    var slots = h('div', 'slots');
    var msg = h('div', 'msg', 'اختار قطعة من تحت وحطها في أول مكان فاضي.');
    var PARTS2 = [
      { id: 'battery', name: 'المصدر' },
      { id: 'switch', name: 'المفتاح' },
      { id: 'resistor', name: 'المقاومة' },
      { id: 'bulb', name: 'المصباح' }
    ];
    var ICON = {
      battery: 'M4 8h3v8H4zM9 6h2v12H9zM13 8h3v8h-3z',
      switch: 'M4 12h5l6-5M4 12h16',
      resistor: 'M4 12h4l1.5-4 3 8 1.5-4H20',
      bulb: 'M12 3a6 6 0 0 0-3 11v3h6v-3a6 6 0 0 0-3-11z'
    };
    var partEls = {};
    var selected = null;
    var placed = [];

    function makePart(P) {
      var b = h('button', 'part');
      b.type = 'button';
      var sv = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      sv.setAttribute('viewBox', '0 0 24 24');
      var pth = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      pth.setAttribute('d', ICON[P.id]);
      pth.setAttribute('fill', 'none');
      pth.setAttribute('stroke', 'currentColor');
      pth.setAttribute('stroke-width', '1.7');
      pth.setAttribute('stroke-linejoin', 'round');
      sv.appendChild(pth);
      b.appendChild(sv);
      b.appendChild(document.createTextNode(P.name));
      b.addEventListener('click', function () {
        if (b.classList.contains('used')) return;
        selected = P.id;
        Object.keys(partEls).forEach(function (k) { partEls[k].classList.remove('sel'); });
        b.classList.add('sel');
        msg.className = 'msg';
        msg.textContent = 'حط ' + P.name + ' في مكانه.';
      });
      partEls[P.id] = b;
      tray.appendChild(b);
    }
    PARTS2.forEach(makePart);
    c0.appendChild(tray);

    var slotEls = [];
    function buildSlots() {
      slots.innerHTML = '';
      slotEls = [];
      for (var i2 = 0; i2 < 4; i2++) {
        (function (idx) {
          var sl = h('div', 'slot');
          sl.appendChild(h('b', null, 'مكان ' + ar(idx + 1)));
          sl.appendChild(document.createTextNode('فاضي'));
          sl.addEventListener('click', function () {
            if (placed[idx]) return;
            if (!selected) {
              msg.className = 'msg no';
              msg.textContent = 'اختار قطعة الأول من تحت، وبعدين حطها في المكان.';
              return;
            }
            if (selected === PARTS2[idx].id) {
              placed[idx] = selected;
              sl.className = 'slot ok';
              sl.innerHTML = '';
              sl.appendChild(h('b', null, PARTS2[idx].name));
              sl.appendChild(document.createTextNode('تم'));
              partEls[selected].classList.add('used');
              partEls[selected].classList.remove('sel');
              selected = null;
              msg.className = 'msg ok';
              msg.textContent = 'صح، ' + PARTS2[idx].name + ' في مكانه.';
              if (placed.filter(Boolean).length === 4) {
                msg.className = 'msg ok';
                msg.textContent = 'الدائرة اتمّت وقفلت، والمصباح ولّع. غيّر فرق الجهد أو المقاومة تحت وشوف اللمعان بيتغيّر إزاي.';
                if (typeof paint === 'function') paint();
              }
            } else {
              sl.className = 'slot no';
              msg.className = 'msg no';
              msg.textContent = 'المكان ده مش بتاع ' + (selected ? partEls[selected].textContent.trim() : '') + '. الترتيب: المصدر، ثم المفتاح، ثم المقاومة، ثم المصباح.';
              setTimeout(function () { sl.className = 'slot'; }, 900);
            }
          });
          slotEls.push(sl);
          slots.appendChild(sl);
        })(i2);
      }
    }
    buildSlots();
    c0.appendChild(slots);

    var row0 = h('div', 'row');
    var reset0 = h('button', 'btn', 'من الأول');
    reset0.type = 'button';
    reset0.addEventListener('click', function () {
      placed = []; selected = null;
      Object.keys(partEls).forEach(function (k) { partEls[k].classList.remove('used', 'sel'); });
      buildSlots();
      msg.className = 'msg';
      msg.textContent = 'اختار قطعة من تحت وحطها في أول مكان فاضي.';
    });
    row0.appendChild(reset0);
    c0.appendChild(row0);
    c0.appendChild(msg);
    c0.appendChild(h('div', 'src', 'ترتيب الدائرة البسيطة من الكتاب: مصدر، ومفتاح، ومقاومة، ومصباح في مسار متصل (ص٤٧ و٤٩).'));
    box.appendChild(c0);

    /* ---------------------------- ١) لوحة التوصيل ---------------------------- */
    var c1 = h('div', 'card');
    c1.appendChild(h('h3', null, 'لوحة التوصيل'));
    c1.appendChild(h('p', 'sub',
      'مصدر ومقاومات ومفتاح. غيّر فرق الجهد والمقاومة وعدد المقاومات، وبدّل بين التوالي والتوازي، وشوف التيار وسطوع المصابيح.'));

    var modes = h('div', 'modes');
    var bSer = h('button', 'mode on', 'توالي');
    var bPar = h('button', 'mode', 'توازي');
    bSer.type = 'button'; bPar.type = 'button';
    modes.appendChild(bSer); modes.appendChild(bPar);
    c1.appendChild(modes);

    var ctrls = h('div', 'ctrls');
    function mkCtrl(labelTxt, min, max, val, unit) {
      var d = h('div', 'ctrl');
      var lab = h('label');
      lab.appendChild(document.createTextNode(labelTxt));
      var out = h('output');
      lab.appendChild(out);
      var inp = document.createElement('input');
      inp.type = 'range'; inp.min = min; inp.max = max; inp.step = 1; inp.value = val;
      inp.setAttribute('aria-label', labelTxt);
      d.appendChild(lab); d.appendChild(inp);
      ctrls.appendChild(d);
      return { inp: inp, out: out, unit: unit };
    }
    var cV = mkCtrl('فرق الجهد (ڤولت)', 0, 12, 6, 'V');
    var cR = mkCtrl('المقاومة (أوم)', 1, 10, 2, 'Ω');
    var cN = mkCtrl('عدد المقاومات', 1, 3, 1, '');
    c1.appendChild(ctrls);

    var stage = h('div', 'stage');
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 320 190');
    stage.appendChild(svg);
    c1.appendChild(stage);

    var read = h('div', 'read');
    var kvI = h('div', 'kv'); var vI = h('b', null, '—'); kvI.appendChild(vI); kvI.appendChild(h('span', null, 'شدة التيار (أمبير)'));
    var kvR = h('div', 'kv'); var vR = h('b', null, '—'); kvR.appendChild(vR); kvR.appendChild(h('span', null, 'المقاومة المكافئة (أوم)'));
    var kvP = h('div', 'kv'); var vP = h('b', null, '—'); kvP.appendChild(vP); kvP.appendChild(h('span', null, 'القدرة (وات)'));
    read.appendChild(kvI); read.appendChild(kvR); read.appendChild(kvP);
    c1.appendChild(read);

    var law = h('div', 'law');
    c1.appendChild(law);
    c1.appendChild(h('div', 'note',
      'التوالي: مسار واحد متصل، ونفس شدة التيار بتمر في كل المقاومات، وفرق الجهد بيتوزع، والمقاومة المكافئة = عدد المقاومات × قيمة الواحدة. التوازي: مسارات متفرعة، وفرق الجهد بيتساوى، والتيار بيتوزع، والمقاومة المكافئة = قيمة الواحدة ÷ عددها (ص٤٩).'));

    var mode = 'series';
    bSer.addEventListener('click', function () { mode = 'series'; bSer.className = 'mode on'; bPar.className = 'mode'; paint(); });
    bPar.addEventListener('click', function () { mode = 'parallel'; bPar.className = 'mode on'; bSer.className = 'mode'; paint(); });

    var SVGNS = 'http://www.w3.org/2000/svg';
    function s(tag, attrs, txt) {
      var e = document.createElementNS(SVGNS, tag);
      for (var k in attrs) if (attrs.hasOwnProperty(k)) e.setAttribute(k, attrs[k]);
      if (txt != null) e.textContent = txt;
      return e;
    }

    function paint() {
      var V = parseFloat(cV.inp.value) || 0;
      var R = parseFloat(cR.inp.value) || 1;
      var N = parseInt(cN.inp.value, 10) || 1;
      cV.out.textContent = ar(V) + ' ڤولت';
      cR.out.textContent = ar(R) + ' أوم';
      cN.out.textContent = ar(N) + (N === 1 ? ' مقاومة' : ' مقاومات');

      var Req = mode === 'series' ? N * R : R / N;
      var I = Req > 0 ? V / Req : 0;
      var P = V * I;
      vI.textContent = fmt(I);
      vR.textContent = fmt(Req);
      vP.textContent = fmt(P);
      law.innerHTML = '';
      law.appendChild(document.createTextNode('قانون أوم: '));
      var eq = document.createElement('span');
      eq.setAttribute('dir', 'ltr');
      eq.style.direction = 'ltr';
      eq.style.unicodeBidi = 'isolate';
      eq.style.display = 'inline-block';
      eq.style.fontFamily = '"Courier New",monospace';
      var r2 = function (x) { return Math.round(x * 100) / 100; };
      eq.textContent = 'I = V ÷ R = ' + r2(V) + ' ÷ ' + r2(Req) + ' = ' + r2(I) + ' A';
      law.appendChild(eq);
      law.appendChild(document.createTextNode(' أي ' + fmt(I) + ' أمبير '));
      law.appendChild(h('span', 'pg', 'ص٤٧'));

      /* الرسم */
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var bright = Math.max(0, Math.min(1, I / 3));

      svg.appendChild(s('rect', { x: 0, y: 0, width: 320, height: 190, fill: 'none' }));

      /* البطارية يسار، المصباح يمين */
      var bx = 34, by = 95;
      svg.appendChild(s('rect', { x: bx - 10, y: by - 26, width: 20, height: 52, rx: 5, fill: '#efdca6' }));
      svg.appendChild(s('rect', { x: bx - 5, y: by - 20, width: 10, height: 40, rx: 3, fill: '#0c3a2d' }));
      svg.appendChild(s('text', { x: bx, y: by + 46, fill: '#efdca6', 'font-size': 11, 'text-anchor': 'middle', direction: 'ltr' }, V + ' V'));

      var lampX = 268, lampY = 62;
      var glow = s('circle', { cx: lampX, cy: lampY, r: 26, fill: 'rgba(239,220,166,' + (0.10 + bright * 0.55) + ')' });
      svg.appendChild(glow);
      svg.appendChild(s('circle', { cx: lampX, cy: lampY, r: 13, fill: bright > 0.02 ? 'rgba(255,244,205,' + (0.35 + bright * 0.65) + ')' : '#22322b', stroke: '#efdca6', 'stroke-width': 1.5 }));
      svg.appendChild(s('text', { x: lampX, y: lampY + 44, fill: '#cfe0d8', 'font-size': 10.5, 'text-anchor': 'middle' }, 'سطوع ' + ar(Math.round(bright * 100)) + '٪'));

      /* الأسلاك */
      var wire = { stroke: '#8fd3b6', 'stroke-width': 2, fill: 'none' };
      svg.appendChild(s('path', { d: 'M' + (bx + 10) + ' ' + (by - 20) + ' H 60 V 30 H 230 V ' + lampY, stroke: '#8fd3b6', 'stroke-width': 2, fill: 'none' }));
      svg.appendChild(s('path', { d: 'M' + (bx + 10) + ' ' + (by + 20) + ' H 60 V 160 H 230 V ' + (lampY + 13), stroke: '#8fd3b6', 'stroke-width': 2, fill: 'none' }));
      svg.appendChild(s('path', { d: 'M' + lampX + ' ' + (lampY - 13) + ' V 30', stroke: '#8fd3b6', 'stroke-width': 2, fill: 'none' }));

      /* المقاومات */
      var i;
      if (mode === 'series') {
        for (i = 0; i < N; i++) {
          var x = 96 + i * 54;
          svg.appendChild(s('rect', { x: x, y: 152, width: 40, height: 16, rx: 4, fill: '#0c3a2d', stroke: '#efdca6', 'stroke-width': 1.4 }));
          svg.appendChild(s('text', { x: x + 20, y: 148, fill: '#cfe0d8', 'font-size': 9.5, 'text-anchor': 'middle' }, R + 'Ω'));
        }
      } else {
        var y0 = 96;
        for (i = 0; i < N; i++) {
          var yy = 96 + (i - (N - 1) / 2) * 34;
          svg.appendChild(s('path', { d: 'M 96 ' + y0 + ' H 120 V ' + yy + ' H 150', stroke: '#8fd3b6', 'stroke-width': 2, fill: 'none' }));
          svg.appendChild(s('path', { d: 'M 190 ' + yy + ' H 220 V ' + y0, stroke: '#8fd3b6', 'stroke-width': 2, fill: 'none' }));
          svg.appendChild(s('rect', { x: 150, y: yy - 8, width: 40, height: 16, rx: 4, fill: '#0c3a2d', stroke: '#efdca6', 'stroke-width': 1.4 }));
          svg.appendChild(s('text', { x: 170, y: yy - 12, fill: '#cfe0d8', 'font-size': 9.5, 'text-anchor': 'middle' }, R + 'Ω'));
        }
      }

      /* المفتاح */
      svg.appendChild(s('text', { x: 20, y: 30, fill: '#efdca6', 'font-size': 11 }, 'مفتاح'));
      svg.appendChild(s('circle', { cx: 44, cy: 30, r: 3.5, fill: '#efdca6' }));
      svg.appendChild(s('circle', { cx: 62, cy: 30, r: 3.5, fill: '#efdca6' }));
      svg.appendChild(s('path', { d: 'M44 30 L62 22', stroke: '#efdca6', 'stroke-width': 2 }));

      svg.appendChild(s('text', { x: 160, y: 182, fill: '#8fb3a4', 'font-size': 10, 'text-anchor': 'middle' },
        mode === 'series' ? 'الكل في مسار واحد — نفس التيار في كل مقاومة' : 'مسارات متفرعة — نفس فرق الجهد على كل مقاومة'));
    }
    cV.inp.addEventListener('input', paint);
    cR.inp.addEventListener('input', paint);
    cN.inp.addEventListener('input', paint);
    paint();
    box.appendChild(c1);

    /* --------------------------- ٢) القدرة والتكلفة --------------------------- */
    var c2 = h('div', 'card');
    c2.appendChild(h('h3', null, 'القدرة والتكلفة'));
    c2.appendChild(h('p', 'sub',
      'كل جهاز ليه قدرة بالوات. شوف استهلاكه وتكلفته في الشهر بالسعر اللي بتدفعه.'));
    var cc = h('div', 'cost');
    function mkCost(labelTxt, min, max, val, unit) {
      var d = h('div', 'ctrl');
      var lab = h('label');
      lab.appendChild(document.createTextNode(labelTxt));
      var out = h('output');
      lab.appendChild(out);
      var inp = document.createElement('input');
      inp.type = 'range'; inp.min = min; inp.max = max; inp.step = (max - min) > 40 ? 5 : 1; inp.value = val;
      inp.setAttribute('aria-label', labelTxt);
      d.appendChild(lab); d.appendChild(inp);
      cc.appendChild(d);
      return { inp: inp, out: out, unit: unit };
    }
    var cP = mkCost('قدرة الجهاز (وات)', 5, 2500, 20, 'وات');
    var cH = mkCost('ساعات التشغيل في اليوم', 1, 24, 12, 'ساعة');
    var cS = mkCost('سعر الكيلووات.ساعة (جنيه)', 50, 400, 155, 'قرش');
    c2.appendChild(cc);
    var outCost = h('div', 'law');
    c2.appendChild(outCost);
    c2.appendChild(h('div', 'note',
      'الطريقة من الكتاب (ص٥١): القدرة بالوات ÷ ١٠٠٠ عشان نطلع الكيلووات، × عدد الساعات، × سعر الكيلووات.ساعة. والكيلووات.ساعة = ٣٫٦ × ١٠ أس ٦ جول.'));

    function paintCost() {
      var P = parseFloat(cP.inp.value);
      var H = parseFloat(cH.inp.value);
      var price = parseFloat(cS.inp.value) / 100;
      cP.out.textContent = ar(P) + ' وات';
      cH.out.textContent = ar(H) + ' ساعة';
      cS.out.textContent = fmt(price) + ' جنيه';
      var kwhDay = (P / 1000) * H;
      var kwhMonth = kwhDay * 30;
      var cost = kwhMonth * price;
      outCost.innerHTML = '';
      outCost.appendChild(document.createTextNode(
        'الاستهلاك في الشهر: ' + fmt(kwhMonth) + ' كيلووات.ساعة، والتكلفة: '));
      var b = h('b', null, fmt(cost) + ' جنيه');
      outCost.appendChild(b);
      outCost.appendChild(document.createTextNode(' '));
      outCost.appendChild(h('span', 'pg', 'ص٥١'));
    }
    cP.inp.addEventListener('input', paintCost);
    cH.inp.addEventListener('input', paintCost);
    cS.inp.addEventListener('input', paintCost);
    paintCost();
    box.appendChild(c2);

    /* --------------------------- ٢ب) أشكال الكتاب --------------------------- */
    var FIGS = [
      ['science-1-1-01.jpg', 'شكل (١): دائرة قانون أوم', '٤٧'],
      ['science-1-1-02.jpg', 'شكل (٢): تمثيل قانون أوم بيانيًا', '٤٨'],
      ['science-1-1-03.jpg', 'شكل (٥): العلاقة البيانية بين فرق الجهد وشدة التيار', '٤٨'],
      ['science-1-1-05.jpg', 'توصيل المقاومات على التوازي', '٤٩'],
      ['science-1-1-06.jpg', 'جدول مقارنة بين التوصيل على التوالي والتوازي', '٤٩'],
      ['science-1-1-13.jpg', 'شكل (٧): ثلاثة مصابيح في دائرة', '٤٩'],
      ['science-1-1-07.jpg', 'شكل (٩): بطاقة كفاءة الطاقة', '٥٠'],
      ['science-1-1-08.jpg', 'شكل (١٠): مصباح ليد', '٥٠'],
      ['science-1-1-10.jpg', 'شكل (١٢): مصباح فلورست ومصباح ليد', '٥١'],
      ['science-1-1-09.jpg', 'شكل (١١): عداد منزلي يسجل استهلاك الطاقة الكهربية', '٥١'],
      ['science-1-1-11.jpg', 'جدول القدرة الكهربية للأجهزة المنزلية', '٥٢'],
      ['science-1-1-12.jpg', 'شكل (١٣): التحميل الزائد', '٥٢']
    ];
    var cF = h('div', 'card');
    cF.appendChild(h('h3', null, 'أشكال الدرس'));
    cF.appendChild(h('p', 'sub', 'أشكال الكتاب نفسه، من صفحة الدرس.'));
    var figs2 = h('div', 'figs');
    FIGS.forEach(function (f) {
      var fig = h('figure');
      var img = document.createElement('img');
      img.src = 'assets/figures/science/' + f[0];
      img.alt = f[1];
      img.loading = 'lazy';
      fig.appendChild(img);
      var cap = h('figcaption', null, f[1] + ' ');
      cap.appendChild(h('span', 'pg', 'ص ' + f[2]));
      fig.appendChild(cap);
      figs2.appendChild(fig);
    });
    cF.appendChild(figs2);
    box.appendChild(cF);

    /* ------------------------------ ٣) التمارين ------------------------------ */
    var c3 = h('div', 'card');
    c3.appendChild(h('h3', null, 'تدريبات سريعة'));
    var exWrap = h('div');
    c3.appendChild(exWrap);
    box.appendChild(c3);

    var ei = 0, solved = false;
    function renderEx() {
      exWrap.innerHTML = '';
      var e = EX[ei];
      solved = false;
      exWrap.appendChild(h('div', 'q', (ei + 1) + ') ' + e.q));
      var fb = h('div', 'fb');
      e.opts.forEach(function (o, idx) {
        var b = h('button', 'opt', o);
        b.type = 'button';
        b.addEventListener('click', function () {
          if (solved) return;
          if (idx === e.ans) {
            solved = true;
            b.className = 'opt ok';
            fb.className = 'fb ok show';
            fb.textContent = 'صح. ' + e.why;
            store.ok = Math.max(store.ok, ei + 1);
            writeStore(store);
            prog.textContent = 'حلّيت ' + ar(store.ok) + ' من ' + ar(EX.length);
          } else {
            b.className = 'opt bad';
            b.disabled = true;
            fb.className = 'fb bad show';
            fb.textContent = 'مش الإجابة. جرّب نفس الأرقام على لوحة التوصيل فوق وشوف الناتج، وبعدها اختار.';
          }
        });
        exWrap.appendChild(b);
      });
      exWrap.appendChild(fb);
      var nav = h('div', 'exnav');
      var nb = h('button', 'btn', ei === EX.length - 1 ? 'إعادة من الأول' : 'السؤال التالي');
      nb.type = 'button';
      nb.addEventListener('click', function () {
        ei = ei === EX.length - 1 ? 0 : ei + 1;
        renderEx();
      });
      var prog = h('div', 'prog', 'حلّيت ' + ar(store.ok) + ' من ' + ar(EX.length));
      nav.appendChild(nb); nav.appendChild(prog);
      exWrap.appendChild(nav);
    }
    renderEx();

    box.appendChild(h('div', 'src',
      'المصدر: كتاب العلوم — الثالث الإعدادي — الترم الأول — ص٤٦–٥٣ (قانون أوم، التوالي والتوازي، القدرة والطاقة، السلامة).'));
    root.appendChild(box);
  }

  NS.labs['lab-circuits'] = {
    id: 'lab-circuits',
    title: 'معمل الدوائر الكهربية',
    unit: 'الوحدة الثانية — الكهربية والمغناطيسية',
    mount: mount
  };

  function auto() {
    var nodes = document.querySelectorAll('[data-science-lab="lab-circuits"]');
    for (var i = 0; i < nodes.length; i++) mount(nodes[i]);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto);
  else auto();
})();
