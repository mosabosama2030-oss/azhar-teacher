/* =====================================================================
   معمل العلوم التفاعلي — وحدة القوى الكهربية والمغناطيسية
   ملف مستقل: لا يعتمد على أي مكتبة خارجية، ولا يلمس ملفات المحرك.
   الاستخدام عند الدمج:
     <script src="lab-magnetism.js"></script>
     <div data-science-lab="lab-magnetism"></div>
   أو: AzharScience.labs['lab-magnetism'].mount(el)
   المصدر: كتاب العلوم — الثالث الإعدادي — الترم الأول — ص٥٤–٦٤
     ص٥٥ : أورستد، المجال المغناطيسي وانحراف إبرة البوصلة
     ص٥٦–٥٧ : المغناطيس الكهربي، قوته مع اللفات والتيار والقلب المطاوع
     ص٥٨ : الجرس الكهربائي والسلك في المجال المغناطيسي
     ص٥٩–٦٠ : المحرك الكهربي وعزم الازدواج وتحويل الطاقة
     ص٦١–٦٢ : المولد، السرعة والقوة الدافعة، التيار المتردد
   ===================================================================== */
(function () {
  'use strict';
  var NS = (window.AzharScience = window.AzharScience || { labs: {}, widgets: {} });
  if (!NS.labs) NS.labs = {};

  var STORE = 'azs-lab-magnetism:v1';
  var FIGDIR = 'assets/figures/science/';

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
  function ltrNum(txt) {
    var s = document.createElement('span');
    s.setAttribute('dir', 'ltr');
    s.style.direction = 'ltr';
    s.style.unicodeBidi = 'isolate';
    s.style.display = 'inline-block';
    s.textContent = txt;
    return s;
  }

  var CSS = [
    '.azs-mag{font-family:"Segoe UI",Tahoma,"Noto Naskh Arabic",serif;direction:rtl;color:#12211b;}',
    '.azs-mag *{box-sizing:border-box;}',
    '.azs-mag .card{background:#fff;border:1px solid #e6e1d3;border-radius:20px;padding:16px;margin-bottom:14px;}',
    '.azs-mag h3{margin:0 0 6px;font-size:17px;color:#0c3a2d;}',
    '.azs-mag .sub{font-size:12.5px;color:#6c7c74;line-height:1.8;margin:0;}',
    '.azs-mag .pg{font-size:11px;color:#a5831f;border:1px solid #e6d29a;background:#fdf6e3;border-radius:999px;padding:1px 7px;white-space:nowrap;}',
    '.azs-mag .modes{display:flex;gap:8px;margin-top:14px;flex-wrap:wrap;}',
    '.azs-mag .mode{flex:1 1 40%;border:1px solid #e6e1d3;background:#f7f4ec;color:#0c3a2d;border-radius:12px;',
    'padding:9px 10px;font-size:12.5px;font-family:inherit;cursor:pointer;}',
    '.azs-mag .mode.on{background:#0c3a2d;color:#fff;border-color:#0c3a2d;}',
    '.azs-mag .ctrls{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:12px;}',
    '.azs-mag .ctrl{background:#f7f4ec;border:1px solid #e6e1d3;border-radius:14px;padding:10px 12px;}',
    '.azs-mag .ctrl label{display:flex;justify-content:flex-start;gap:10px;font-size:12.5px;font-weight:700;color:#15523f;margin-bottom:8px;}',
    '.azs-mag .ctrl output{color:#0c3a2d;font-size:13.5px;font-weight:700;letter-spacing:0;word-spacing:0;font-variant-numeric:tabular-nums;unicode-bidi:isolate;}',
    '.azs-mag input[type=range]{width:100%;accent-color:#15523f;}',
    '.azs-mag .stage{margin-top:14px;background:linear-gradient(180deg,#0b2f25,#0c3a2d);border-radius:16px;padding:8px;}',
    '.azs-mag svg{display:block;width:100%;height:auto;}',
    '.azs-mag .read{display:flex;gap:10px;margin-top:12px;flex-wrap:wrap;}',
    '.azs-mag .kv{flex:1 1 28%;background:#f7f4ec;border:1px solid #e6e1d3;border-radius:12px;padding:9px 10px;text-align:center;}',
    '.azs-mag .kv b{display:block;font-size:16px;color:#0c3a2d;font-variant-numeric:tabular-nums;letter-spacing:0;word-spacing:0;}',
    '.azs-mag .kv span{font-size:11px;color:#6c7c74;}',
    '.azs-mag .note{margin-top:12px;background:#eef7f2;border:1px solid #cbe7d9;border-radius:12px;padding:10px 12px;font-size:12.5px;line-height:1.9;color:#1d5b43;}',
    '.azs-mag .hint{font-size:11.5px;color:#6c7c74;margin-top:10px;line-height:1.8;}',
    '.azs-mag .figs{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px;}',
    '.azs-mag figure{margin:0;background:#f7f4ec;border:1px solid #e6e1d3;border-radius:14px;overflow:hidden;}',
    '.azs-mag figure img{display:block;width:100%;height:128px;object-fit:contain;background:#fff;}',
    '.azs-mag figcaption{font-size:11px;color:#6c7c74;padding:7px 9px;line-height:1.6;}',
    '.azs-mag .q{font-size:13.5px;font-weight:700;line-height:1.8;margin-bottom:9px;}',
    '.azs-mag .opt{display:block;width:100%;text-align:right;border:1px solid #e6e1d3;background:#f7f4ec;border-radius:12px;',
    'padding:9px 11px;margin-bottom:7px;font-size:13px;font-family:inherit;cursor:pointer;color:#12211b;}',
    '.azs-mag .opt:hover{background:#fff;}',
    '.azs-mag .opt.ok{background:#2f7d5d;border-color:#2f7d5d;color:#fff;}',
    '.azs-mag .opt.bad{background:#fbe9e5;border-color:#b4452f;color:#b4452f;}',
    '.azs-mag .fb{display:none;font-size:12.5px;line-height:1.8;border-radius:12px;padding:10px 12px;margin-top:4px;}',
    '.azs-mag .fb.show{display:block;}',
    '.azs-mag .fb.ok{background:#eef7f2;border:1px solid #cbe7d9;color:#1d5b43;}',
    '.azs-mag .fb.bad{background:#fdf1ee;border:1px solid #f2d3cb;color:#8e3a28;}',
    '.azs-mag .exnav{display:flex;justify-content:space-between;align-items:center;margin-top:10px;gap:10px;}',
    '.azs-mag .btn{background:#0c3a2d;color:#fff;border:0;border-radius:12px;padding:9px 15px;font-size:12.5px;font-family:inherit;cursor:pointer;}',
    '.azs-mag .prog{font-size:12px;color:#6c7c74;}',
    '.azs-mag .src{font-size:11px;color:#6c7c74;margin-top:8px;line-height:1.7;}',
    '.azs-mag .coil{transform-origin:110px 90px;transition:transform .1s linear;}',
    '@media (max-width:430px){.azs-mag .ctrls{grid-template-columns:1fr;}}'
  ].join('');

  var EX = [
    { q: 'إيه اللي لاحظه أورستد لما مر تيار في سلك؟',
      opts: ['إبرة البوصلة انحرفت عن اتجاهها', 'السلك بيسخن', 'المصباح يطفى'], ans: 0,
      why: 'أورستد لاحظ إن مرور تيار كهربي في سلك بينتج مجال مغناطيسي حواليه، والمجال ده بيسبب انحراف إبرة البوصلة (ص٥٥).' },
    { q: 'قوة المغناطيس الكهربي بتزيد بإيه؟',
      opts: ['بزيادة عدد اللفات وشدة التيار وبقلب من الحديد المطاوع', 'بزيادة طول السلك بس', 'بتقل لما التيار يزيد'], ans: 0,
      why: 'القوة بتزيد بزيادة عدد اللفات، وبزيادة شدة التيار، وباستخدام الحديد المطاوع قلبًا (ص٥٧).' },
    { q: 'ليه قلب المغناطيس الكهربي بيتعمل من حديد مطاوع؟',
      opts: ['لأنه بيكتسب المغنطة ويفقدها بسهولة', 'لأنه مش بيتأثر بالتيار', 'لأنه خفيف'], ans: 0,
      why: 'الحديد المطاوع بيكتسب المغنطة ويفقدها بسهولة، وده اللي بيخلي المغناطيس الكهربي مؤقت (ص٥٧).' },
    { q: 'المحرك الكهربي بيحوّل الطاقة إزاي؟',
      opts: ['من كهربية لحركية', 'من حركية لكهربية', 'من حرارية لكهربية'], ans: 0,
      why: 'المحرك بيحوّل الطاقة الكهربية لطاقة حركية (ميكانيكية)، والمولد بيعمل العكس (ص٦٠–٦٢).' },
    { q: 'شدة إضاءة مصباح الدراجة المزودة بدينامو بتزيد ليه لما السرعة تزيد؟',
      opts: ['لأن القوة الدافعة المتولدة بتزيد بزيادة سرعة دوران الملف', 'لأن المقاومة بتقل', 'لأن المصباح بيكبر'], ans: 0,
      why: 'القوة الدافعة اللي بيولدها الملف بتزيد بزيادة السرعة اللي بيتدار بيها، فبيزيد ضوء المصباح (ص٦٢).' }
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

  var SVGNS = 'http://www.w3.org/2000/svg';
  function sv(tag, attrs, txt) {
    var e = document.createElementNS(SVGNS, tag);
    for (var k in attrs) if (attrs.hasOwnProperty(k)) e.setAttribute(k, attrs[k]);
    if (txt != null) e.textContent = txt;
    return e;
  }

  function mount(root) {
    if (!root) return;
    if (!document.getElementById('azs-mag-css')) {
      var st = document.createElement('style');
      st.id = 'azs-mag-css';
      st.textContent = CSS;
      document.head.appendChild(st);
    }
    root.innerHTML = '';
    var store = readStore();
    var box = h('div', 'azs-mag');

    /* --------------------------- ١) تجربة أورستد --------------------------- */
    var c1 = h('div', 'card');
    c1.appendChild(h('h3', null, 'تجربة أورستد'));
    c1.appendChild(h('p', 'sub',
      'سلك بيمر بيه تيار، وتحته بوصلة. زوّد التيار أو اقلبه، وشوف إبرة البوصلة بتعمل إيه.'));
    var ctrls1 = h('div', 'ctrls');
    var dI = h('div', 'ctrl');
    var labI = h('label');
    labI.style.justifyContent = 'flex-start';
    labI.appendChild(document.createTextNode('شدة التيار (أمبير): '));
    var outI = h('output');
    labI.appendChild(outI);
    var inI = document.createElement('input');
    inI.type = 'range'; inI.min = 0; inI.max = 10; inI.step = 1; inI.value = 5;
    inI.setAttribute('aria-label', 'شدة التيار');
    dI.appendChild(labI); dI.appendChild(inI);
    ctrls1.appendChild(dI);

    var dDir = h('div', 'ctrl');
    var labD = h('label');
    labD.appendChild(document.createTextNode('اتجاه التيار'));
    dDir.appendChild(labD);
    var dirRow = h('div', 'modes');
    dirRow.style.marginTop = '0';
    var bR = h('button', 'mode on', 'يمين ←');
    var bL = h('button', 'mode', '← شمال');
    bR.type = 'button'; bL.type = 'button';
    dirRow.appendChild(bR); dirRow.appendChild(bL);
    dDir.appendChild(dirRow);
    ctrls1.appendChild(dDir);
    c1.appendChild(ctrls1);

    var stage1 = h('div', 'stage');
    var s1 = sv('svg', { viewBox: '0 0 320 200' });
    stage1.appendChild(s1);
    c1.appendChild(stage1);

    var note1 = h('div', 'note');
    c1.appendChild(note1);
    c1.appendChild(h('div', 'hint',
      'المجال المغناطيسي منطقة حول المغناطيس أو حول السلك الحامل للتيار، وخطوطه وهمية بتمثل اتجاهه وشدة قوته (ص٥٥ و٦٢).'));

    var dir = 1;
    bR.addEventListener('click', function () { dir = 1; bR.className = 'mode on'; bL.className = 'mode'; paint1(); });
    bL.addEventListener('click', function () { dir = -1; bL.className = 'mode on'; bR.className = 'mode'; paint1(); });

    function paint1() {
      var I = parseFloat(inI.value);
      outI.textContent = ar(I);
      var angle = (I / 10) * 78 * dir;
      while (s1.firstChild) s1.removeChild(s1.firstChild);

      /* السلك */
      s1.appendChild(sv('line', { x1: 20, y1: 70, x2: 300, y2: 70, stroke: '#8fd3b6', 'stroke-width': 3 }));
      s1.appendChild(sv('text', { x: 160, y: 58, fill: '#efdca6', 'font-size': 10, 'text-anchor': 'middle' }, 'سلك التيار'));

      /* أسهم اتجاه التيار */
      for (var i = 0; i < 5; i++) {
        var x0 = 50 + i * 52;
        var d = dir > 0 ? 1 : -1;
        s1.appendChild(sv('path', {
          d: 'M' + x0 + ' 70 l' + (8 * d) + ' -5 l0 10 z',
          fill: '#efdca6'
        }));
      }

      /* البوصلة */
      s1.appendChild(sv('circle', { cx: 160, cy: 138, r: 30, fill: '#fdf6e3', stroke: '#c8a53c', 'stroke-width': 2 }));
      s1.appendChild(sv('circle', { cx: 160, cy: 138, r: 2.6, fill: '#0c3a2d' }));
      var rad = (angle - 90) * Math.PI / 180;
      var nx = 160 + Math.cos(rad) * 24, ny = 138 + Math.sin(rad) * 24;
      var bx = 160 - Math.cos(rad) * 16, by = 138 - Math.sin(rad) * 16;
      s1.appendChild(sv('line', { x1: bx, y1: by, x2: nx, y2: ny, stroke: '#b4452f', 'stroke-width': 3, 'stroke-linecap': 'round' }));
      s1.appendChild(sv('text', { x: 160, y: 186, fill: '#8fb3a4', 'font-size': 10, 'text-anchor': 'middle' }, 'إبرة البوصلة'));

      note1.innerHTML = '';
      if (I === 0) {
        note1.textContent = 'مفيش تيار، فالإبرة واقفة في اتجاهها الأصلي. أول ما التيار يمر، الإبرة هتنحرف.';
      } else {
        note1.appendChild(document.createTextNode('التيار '));
        note1.appendChild(ltrNum(I + ' A'));
        note1.appendChild(document.createTextNode(' بيعمل مجال مغناطيسي حوالين السلك، والإبرة انحرفت ' + ar(Math.round(Math.abs(angle))) + ' درجة ناحية ' + (dir > 0 ? 'اليمين' : 'الشمال') + '. '));
        note1.appendChild(h('span', 'pg', 'ص٥٥'));
      }
    }
    inI.addEventListener('input', paint1);
    paint1();
    box.appendChild(c1);

    /* ------------------------- ٢) المغناطيس الكهربي ------------------------- */
    var c2 = h('div', 'card');
    c2.appendChild(h('h3', null, 'المغناطيس الكهربي'));
    c2.appendChild(h('p', 'sub',
      'سلك نحاسي معزول ملفوف حول قلب حديد. زوّد اللفات أو التيار، وشوف عدد الدبابيس اللي بيشيلها.'));
    var ctrls2 = h('div', 'ctrls');
    function mkC(labelTxt, min, max, step, val) {
      var d = h('div', 'ctrl');
      var lab = h('label');
      lab.style.justifyContent = 'flex-start';
      lab.appendChild(document.createTextNode(labelTxt + ': '));
      var out = h('output');
      lab.appendChild(out);
      var inp = document.createElement('input');
      inp.type = 'range'; inp.min = min; inp.max = max; inp.step = step; inp.value = val;
      inp.setAttribute('aria-label', labelTxt);
      d.appendChild(lab); d.appendChild(inp);
      ctrls2.appendChild(d);
      return { inp: inp, out: out };
    }
    var cT = mkC('عدد اللفات (لفة)', 10, 100, 10, 40);
    var cI2 = mkC('شدة التيار (أمبير)', 0, 10, 1, 5);
    c2.appendChild(ctrls2);

    var coreRow = h('div', 'modes');
    var bCore = h('button', 'mode on', 'قلب حديد مطاوع');
    var bNoCore = h('button', 'mode', 'بدون قلب');
    bCore.type = 'button'; bNoCore.type = 'button';
    coreRow.appendChild(bCore); coreRow.appendChild(bNoCore);
    c2.appendChild(coreRow);

    var stage2 = h('div', 'stage');
    var s2 = sv('svg', { viewBox: '0 0 320 200' });
    stage2.appendChild(s2);
    c2.appendChild(stage2);

    var read2 = h('div', 'read');
    var kvA = h('div', 'kv'); var vA = h('b', null, '٠'); kvA.appendChild(vA); kvA.appendChild(h('span', null, 'دبابيس متعلّقة'));
    var kvB = h('div', 'kv'); var vB = h('b', null, 'ضعيفة'); kvB.appendChild(vB); kvB.appendChild(h('span', null, 'قوة الجذب'));
    read2.appendChild(kvA); read2.appendChild(kvB);
    c2.appendChild(read2);

    var note2 = h('div', 'note');
    c2.appendChild(note2);
    c2.appendChild(h('div', 'hint',
      'القوة بتزيد بزيادة عدد اللفات، وبزيادة شدة التيار، وبقلب من الحديد المطاوع اللي بيكتسب المغنطة ويفقدها بسهولة (ص٥٧).'));

    var hasCore = true;
    bCore.addEventListener('click', function () { hasCore = true; bCore.className = 'mode on'; bNoCore.className = 'mode'; paint2(); });
    bNoCore.addEventListener('click', function () { hasCore = false; bNoCore.className = 'mode on'; bCore.className = 'mode'; paint2(); });

    function paint2() {
      var T = parseFloat(cT.inp.value);
      var I = parseFloat(cI2.inp.value);
      cT.out.textContent = ar(T);
      cI2.out.textContent = ar(I);
      var power = (T / 100) * (I / 10) * (hasCore ? 1 : 0.45);
      var clips = Math.round(power * 30);
      vA.textContent = ar(clips);
      vB.textContent = clips === 0 ? 'مفيش' : (clips <= 1 ? 'ضعيفة' : (clips <= 4 ? 'متوسطة' : 'قوية'));

      while (s2.firstChild) s2.removeChild(s2.firstChild);
      /* القلب */
      if (hasCore) {
        s2.appendChild(sv('rect', { x: 130, y: 40, width: 60, height: 90, rx: 8, fill: '#b9b2a4', stroke: '#8c8474', 'stroke-width': 1.5 }));
      }
      /* اللفات */
      var loops = Math.max(2, Math.round(T / 8));
      for (var i = 0; i < loops; i++) {
        var y = 46 + (i * (78 / loops));
        s2.appendChild(sv('ellipse', {
          cx: 160, cy: y, rx: hasCore ? 38 : 34, ry: 3.4,
          fill: 'none', stroke: '#d9a441', 'stroke-width': 2
        }));
      }
      /* سلك للبطارية */
      s2.appendChild(sv('path', { d: 'M122 46 H 56 V 176 H 264 V 130', stroke: '#8fd3b6', 'stroke-width': 2, fill: 'none' }));
      s2.appendChild(sv('rect', { x: 250, y: 158, width: 22, height: 20, rx: 4, fill: '#efdca6' }));
      s2.appendChild(sv('text', { x: 232, y: 172, fill: '#efdca6', 'font-size': 10, 'text-anchor': 'middle' }, 'مصدر'));

      /* الدبابيس */
      var shown = Math.min(clips, 14);
      for (var k = 0; k < shown; k++) {
        var cx2 = 132 + (k % 7) * 8;
        var cy2 = 138 + Math.floor(k / 7) * 10;
        s2.appendChild(sv('circle', { cx: cx2, cy: cy2, r: 2.6, fill: '#cfe0d8' }));
      }

      note2.innerHTML = '';
      if (clips === 0) {
        note2.textContent = 'مفيش تيار، فمفيش مغنطة، والدبابيس مش بتتعلق.';
      } else if (clips <= 1) {
        note2.textContent = 'مغناطيس ضعيف: ' + ar(clips) + ' دبوس. زوّد اللفات أو التيار عشان القوة تزيد (ص٥٧).';
      } else if (clips <= 4) {
        note2.textContent = 'قوة متوسطة: ' + ar(clips) + ' دبوس. القلب المطاوع بيركّز المجال فبيزوّد الجذب (ص٥٧).';
      } else {
        note2.textContent = 'مغناطيس قوي: ' + ar(clips) + ' دبوس. لما التيار يتقطع، القلب بيفقد مغنطته والدبابيس بتقع (ص٥٦).';
      }
    }
    cT.inp.addEventListener('input', paint2);
    cI2.inp.addEventListener('input', paint2);
    paint2();
    box.appendChild(c2);

    /* -------------------------- ٣) محرك ومولد -------------------------- */
    var c3 = h('div', 'card');
    c3.appendChild(h('h3', null, 'المحرك والمولد'));
    c3.appendChild(h('p', 'sub',
      'ملف بين قطبي مغناطيس. في المحرك التيار بيلف الملف، وفي المولد اللف بيتحوّل لكهربا. بدّل بينهم وشوف الفرق.'));

    var modeRow = h('div', 'modes');
    var bMotor = h('button', 'mode on', 'محرك: كهربا ← حركة');
    var bGen = h('button', 'mode', 'مولد: حركة ← كهربا');
    bMotor.type = 'button'; bGen.type = 'button';
    modeRow.appendChild(bMotor); modeRow.appendChild(bGen);
    c3.appendChild(modeRow);

    var ctrls3 = h('div', 'ctrls');
    var dS = h('div', 'ctrl');
    var labS = h('label');
    labS.style.justifyContent = 'flex-start';
    var labSTxt = document.createTextNode('شدة التيار (أمبير): ');
    labS.appendChild(labSTxt);
    var outS = h('output');
    labS.appendChild(outS);
    var inS = document.createElement('input');
    inS.type = 'range'; inS.min = 0; inS.max = 10; inS.step = 1; inS.value = 6;
    inS.setAttribute('aria-label', 'شدة التيار أو سرعة الدوران');
    dS.appendChild(labS); dS.appendChild(inS);
    ctrls3.appendChild(dS);
    c3.appendChild(ctrls3);

    var stage3 = h('div', 'stage');
    var s3 = sv('svg', { viewBox: '0 0 320 200' });
    stage3.appendChild(s3);
    c3.appendChild(stage3);

    var note3 = h('div', 'note');
    c3.appendChild(note3);

    var isMotor = true;
    bMotor.addEventListener('click', function () {
      isMotor = true; bMotor.className = 'mode on'; bGen.className = 'mode';
      labSTxt.textContent = 'شدة التيار (أمبير): ';
      paint3(true);
    });
    bGen.addEventListener('click', function () {
      isMotor = false; bGen.className = 'mode on'; bMotor.className = 'mode';
      labSTxt.textContent = 'سرعة الدوران: ';
      paint3(true);
    });

    var angle = 0, raf = null, last = 0;
    function drawFrame() {
      var v = parseFloat(inS.value);
      while (s3.firstChild) s3.removeChild(s3.firstChild);
      /* القطبان */
      s3.appendChild(sv('rect', { x: 40, y: 50, width: 34, height: 100, rx: 6, fill: '#b4452f' }));
      s3.appendChild(sv('text', { x: 57, y: 106, fill: '#fff', 'font-size': 12, 'text-anchor': 'middle' }, 'N'));
      s3.appendChild(sv('rect', { x: 246, y: 50, width: 34, height: 100, rx: 6, fill: '#2f5f8e' }));
      s3.appendChild(sv('text', { x: 263, y: 106, fill: '#fff', 'font-size': 12, 'text-anchor': 'middle' }, 'S'));

      var g = sv('g', {});
      g.setAttribute('transform', 'rotate(' + angle + ' 160 100)');
      g.appendChild(sv('path', { d: 'M160 40 A60 60 0 0 1 216 78', fill: 'none', stroke: '#efdca6', 'stroke-width': 2, 'stroke-dasharray': '5 4' }));
      g.appendChild(sv('path', { d: 'M216 78 l-8 -2 l3 -7 z', fill: '#efdca6' }));
      g.appendChild(sv('rect', { x: 108, y: 74, width: 104, height: 52, rx: 6, fill: 'none', stroke: '#efdca6', 'stroke-width': 3 }));
      g.appendChild(sv('line', { x1: 108, y1: 74, x2: 108, y2: 126, stroke: '#d9a441', 'stroke-width': 4 }));
      s3.appendChild(g);
      s3.appendChild(sv('circle', { cx: 160, cy: 100, r: 3, fill: '#cfe0d8' }));

      /* المصباح في وضع المولد */
      if (!isMotor) {
        var bright = Math.min(1, v / 10);
        s3.appendChild(sv('circle', { cx: 160, cy: 168, r: 20, fill: 'rgba(239,220,166,' + (0.08 + bright * 0.6) + ')' }));
        s3.appendChild(sv('circle', { cx: 160, cy: 168, r: 9, fill: bright > 0.05 ? 'rgba(255,247,214,' + (0.4 + bright * 0.6) + ')' : '#22322b', stroke: '#efdca6', 'stroke-width': 1.2 }));
        s3.appendChild(sv('text', { x: 160, y: 195, fill: '#cfe0d8', 'font-size': 9.5, 'text-anchor': 'middle' }, 'سطوع المصباح ' + Math.round(bright * 100) + '٪'));
      } else {
        s3.appendChild(sv('text', { x: 160, y: 168, fill: '#8fb3a4', 'font-size': 10, 'text-anchor': 'middle' }, 'الملف بيلف بفعل القوة المغناطيسية'));
      }
      s3.appendChild(sv('text', { x: 160, y: 22, fill: '#efdca6', 'font-size': 10.5, 'text-anchor': 'middle' },
        isMotor ? 'تيار في الملف + مجال مغناطيس = دوران' : 'دوران الملف + مجال مغناطيس = قوة دافعة كهربية'));
    }

    function paint3(reset) {
      var v = parseFloat(inS.value);
      outS.textContent = ar(v) + (isMotor ? '' : '');
      if (reset) angle = 0;
      drawFrame();
      note3.innerHTML = '';
      if (isMotor) {
        note3.appendChild(document.createTextNode(
          v === 0 ? 'مفيش تيار، فالملف واقف. أول ما التيار يمر، القوة المغناطيسية على ضلعي الملف بتعمل عزم ازدواج يلفّه (ص٥٩).'
            : 'عزم الازدواج بيزيد بزيادة شدة التيار وعدد اللفات ومساحة وجه الملف وشدة المجال، فالدوران بيبقى أسرع (ص٥٩). '));
      } else {
        note3.appendChild(document.createTextNode(
          v === 0 ? 'الملف واقف، فمفيش قوة دافعة كهربية ومفيش ضوء.'
            : 'كل ما سرعة الدوران تزيد، القوة الدافعة المتولدة تزيد، والمصباح ينوّر أكتر، زي دينامو الدراجة (ص٦٢). '));
      }
      note3.appendChild(h('span', 'pg', isMotor ? 'ص٥٩' : 'ص٦٢'));
    }

    function loop(ts) {
      if (!last) last = ts;
      var dt = Math.min(60, ts - last);
      last = ts;
      var v = parseFloat(inS.value);
      if (v > 0) {
        angle += (isMotor ? 1 : 1) * v * dt * 0.06;
        if (angle > 360) angle -= 360;
        drawFrame();
      }
      raf = requestAnimationFrame(loop);
    }
    inS.addEventListener('input', function () { paint3(false); });
    paint3(true);
    raf = requestAnimationFrame(loop);
    box.appendChild(c3);

    /* --------------------------- ٤) أشكال الدرس --------------------------- */
    var FIGS = [
      ['science-1-2-02.jpg', 'شكل (٢): تجربة أورستد', '٥٥'],
      ['science-1-2-03.jpg', 'شكل (٣): المغناطيس الكهربي', '٥٦'],
      ['science-1-2-01.jpg', 'شكل (١): آلة نقل خردة الحديد', '٥٥'],
      ['science-1-2-06.jpg', 'الجرس الكهربائي: ناقوس ومطرقة', '٥٨'],
      ['science-1-2-07.jpg', 'ملف حول قلب حديد: مغناطيس كهربي', '٥٦'],
      ['science-1-2-08.jpg', 'شكل (٥): مغناطيس دائم وقضيب نحاسي بين قطبيه', '٥٩'],
      ['science-1-2-09.jpg', 'شكل (٧): المحرك المستمر (للإيضاح فقط)', '٥٩'],
      ['science-1-2-10.jpg', 'شكل (١٤): مولد التيار موحد الاتجاه (للإيضاح فقط)', '٦٢'],
      ['science-1-2-11.jpg', 'شكل (١٥): دينامو الدراجة', '٦٢'],
      ['science-1-2-12.jpg', 'شكل (١٧): مولد الطوارئ', '٦٢']
    ];
    var c4 = h('div', 'card');
    c4.appendChild(h('h3', null, 'أشكال الدرس'));
    c4.appendChild(h('p', 'sub', 'أشكال الكتاب نفسه، من صفحة الدرس.'));
    var figs = h('div', 'figs');
    FIGS.forEach(function (f) {
      var fig = h('figure');
      var img = document.createElement('img');
      img.src = FIGDIR + f[0];
      img.alt = f[1];
      img.loading = 'lazy';
      fig.appendChild(img);
      var cap = h('figcaption', null, f[1] + ' ');
      cap.appendChild(h('span', 'pg', 'ص ' + f[2]));
      fig.appendChild(cap);
      figs.appendChild(fig);
    });
    c4.appendChild(figs);
    box.appendChild(c4);

    /* ----------------------------- ٥) التمارين ----------------------------- */
    var c5 = h('div', 'card');
    c5.appendChild(h('h3', null, 'تدريبات سريعة'));
    var exWrap = h('div');
    c5.appendChild(exWrap);
    box.appendChild(c5);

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
            fb.textContent = 'مش الإجابة. جرّب التجربة فوق وشوف المتغير اللي بيزوّد القوة أو الانحراف.';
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
      'المصدر: كتاب العلوم — الثالث الإعدادي — الترم الأول — ص٥٤–٦٤ (أورستد والمجال المغناطيسي، المغناطيس الكهربي، المحرك والمولد، التيار المتردد).'));
    root.appendChild(box);
  }

  NS.labs['lab-magnetism'] = {
    id: 'lab-magnetism',
    title: 'معمل القوى الكهربية والمغناطيسية',
    unit: 'الوحدة الثانية — الكهربية والمغناطيسية',
    mount: mount
  };

  function auto() {
    var nodes = document.querySelectorAll('[data-science-lab="lab-magnetism"]');
    for (var i = 0; i < nodes.length; i++) mount(nodes[i]);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto);
  else auto();
})();
