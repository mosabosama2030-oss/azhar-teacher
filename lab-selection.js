/* =====================================================================
   معمل العلوم التفاعلي — وحدة الانتخاب الطبيعي والصناعي
   ملف مستقل: لا يعتمد على أي مكتبة خارجية، ولا يلمس ملفات المحرك.
   الاستخدام عند الدمج:
     <script src="lab-selection.js"></script>
     <div data-science-lab="lab-selection"></div>
   أو: AzharScience.labs['lab-selection'].mount(el)
   المصدر: كتاب العلوم — الثالث الإعدادي — الترم الأول — ص٧٥–٨٤
     ص٧٦–٧٧ : الجماعة الحيوية، النمو الأسى، المقاومة البيئية، السعة التحملية، منحنى النمو
     ص٧٩ : عوامل بيئية ووراثية، الانتخاب الطبيعي (البيئة بتنتقي صفات موجودة)
     ص٨٠ : مثال الأرانب ٦٠٪ → ٨٣٪، والفراشات والأشنات بعد الثورة الصناعية
     ص٨١ : الانتخاب الصناعي والفرق بينه وبين الطبيعي
     ص٨٢ : التقنيات والبنوك الوراثية، ومخاطرة قلة التنوع الوراثي
   ===================================================================== */
(function () {
  'use strict';
  var NS = (window.AzharScience = window.AzharScience || { labs: {}, widgets: {} });
  if (!NS.labs) NS.labs = {};

  var STORE = 'azs-lab-selection:v1';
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

  var CSS = [
    '.azs-sel{font-family:"Segoe UI",Tahoma,"Noto Naskh Arabic",serif;direction:rtl;color:#12211b;}',
    '.azs-sel *{box-sizing:border-box;}',
    '.azs-sel .card{background:#fff;border:1px solid #e6e1d3;border-radius:20px;padding:16px;margin-bottom:14px;}',
    '.azs-sel h3{margin:0 0 6px;font-size:17px;color:#0c3a2d;}',
    '.azs-sel .sub{font-size:12.5px;color:#6c7c74;line-height:1.8;margin:0;}',
    '.azs-sel .pg{font-size:11px;color:#a5831f;border:1px solid #e6d29a;background:#fdf6e3;border-radius:999px;padding:1px 7px;white-space:nowrap;}',
    '.azs-sel .ctrls{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:12px;}',
    '.azs-sel .ctrl{background:#f7f4ec;border:1px solid #e6e1d3;border-radius:14px;padding:10px 12px;}',
    '.azs-sel .ctrl label{display:flex;justify-content:flex-start;gap:10px;font-size:12.5px;font-weight:700;color:#15523f;margin-bottom:8px;}',
    '.azs-sel .ctrl output{color:#0c3a2d;font-size:13.5px;font-weight:700;letter-spacing:0;word-spacing:0;unicode-bidi:isolate;}',
    '.azs-sel input[type=range]{width:100%;accent-color:#15523f;}',
    '.azs-sel .modes{display:flex;gap:8px;margin-top:12px;flex-wrap:wrap;}',
    '.azs-sel .mode{flex:1 1 40%;border:1px solid #e6e1d3;background:#f7f4ec;color:#0c3a2d;border-radius:12px;',
    'padding:9px 10px;font-size:12.5px;font-family:inherit;cursor:pointer;}',
    '.azs-sel .mode.on{background:#0c3a2d;color:#fff;border-color:#0c3a2d;}',
    '.azs-sel .bars{margin-top:14px;}',
    '.azs-sel .barrow{margin-bottom:9px;}',
    '.azs-sel .barrow span{display:flex;justify-content:space-between;font-size:11.5px;color:#4b5a53;margin-bottom:4px;}',
    '.azs-sel .track{height:14px;border-radius:999px;background:#eef1ee;overflow:hidden;border:1px solid #e6e1d3;}',
    '.azs-sel .track i{display:block;height:100%;transition:width .4s ease;}',
    '.azs-sel .fast{background:#2f7d5d;}',
    '.azs-sel .slow{background:#c8a53c;}',
    '.azs-sel .dark{background:#4a4a55;}',
    '.azs-sel .light{background:#e6d9b8;}',
    '.azs-sel .read{display:flex;gap:10px;margin-top:12px;flex-wrap:wrap;}',
    '.azs-sel .kv{flex:1 1 28%;background:#f7f4ec;border:1px solid #e6e1d3;border-radius:12px;padding:9px 10px;text-align:center;}',
    '.azs-sel .kv b{display:block;font-size:16px;color:#0c3a2d;letter-spacing:0;}',
    '.azs-sel .kv span{font-size:11px;color:#6c7c74;}',
    '.azs-sel .note{margin-top:12px;background:#eef7f2;border:1px solid #cbe7d9;border-radius:12px;padding:10px 12px;font-size:12.5px;line-height:1.9;color:#1d5b43;}',
    '.azs-sel .hint{font-size:11.5px;color:#6c7c74;margin-top:10px;line-height:1.8;}',
    '.azs-sel .btn{background:#0c3a2d;color:#fff;border:0;border-radius:12px;padding:9px 15px;font-size:12.5px;font-family:inherit;cursor:pointer;}',
    '.azs-sel .btn.ghost{background:#f7f4ec;color:#0c3a2d;border:1px solid #e6e1d3;}',
    '.azs-sel .row{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:12px;}',
    '.azs-sel .gens{display:flex;gap:4px;align-items:flex-end;height:64px;margin-top:14px;direction:ltr;}',
    '.azs-sel .gens i{flex:1;background:#2f7d5d;border-radius:3px 3px 0 0;min-height:2px;transition:height .3s ease;}',
    '.azs-sel .figs{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px;}',
    '.azs-sel figure{margin:0;background:#f7f4ec;border:1px solid #e6e1d3;border-radius:14px;overflow:hidden;}',
    '.azs-sel figure img{display:block;width:100%;height:128px;object-fit:contain;background:#fff;}',
    '.azs-sel figcaption{font-size:11px;color:#6c7c74;padding:7px 9px;line-height:1.6;}',
    '.azs-sel .q{font-size:13.5px;font-weight:700;line-height:1.8;margin-bottom:9px;}',
    '.azs-sel .opt{display:block;width:100%;text-align:right;border:1px solid #e6e1d3;background:#f7f4ec;border-radius:12px;',
    'padding:9px 11px;margin-bottom:7px;font-size:13px;font-family:inherit;cursor:pointer;color:#12211b;}',
    '.azs-sel .opt:hover{background:#fff;}',
    '.azs-sel .opt.ok{background:#2f7d5d;border-color:#2f7d5d;color:#fff;}',
    '.azs-sel .opt.bad{background:#fbe9e5;border-color:#b4452f;color:#b4452f;}',
    '.azs-sel .fb{display:none;font-size:12.5px;line-height:1.8;border-radius:12px;padding:10px 12px;margin-top:4px;}',
    '.azs-sel .fb.show{display:block;}',
    '.azs-sel .fb.ok{background:#eef7f2;border:1px solid #cbe7d9;color:#1d5b43;}',
    '.azs-sel .fb.bad{background:#fdf1ee;border:1px solid #f2d3cb;color:#8e3a28;}',
    '.azs-sel .exnav{display:flex;justify-content:space-between;align-items:center;margin-top:10px;gap:10px;}',
    '.azs-sel .prog{font-size:12px;color:#6c7c74;}',
    '.azs-sel .src{font-size:11px;color:#6c7c74;margin-top:8px;line-height:1.7;}',
    '@media (max-width:430px){.azs-sel .ctrls{grid-template-columns:1fr;}}'
  ].join('');

  var EX = [
    { q: 'الانتخاب الطبيعي معناه إيه؟',
      opts: ['البيئة بتنتقي الأفراد الأكثر ملاءمة فيعيشوا ويتكاثروا', 'الكائن بياخد صفة جديدة من البيئة', 'الإنسان هو اللي بيختار الصفات'], ans: 0,
      why: 'البيئة بتنتقي الأفراد الأكثر ملاءمة، فبيفضلوا ويتكاثروا وينقلوا صفاتهم، والأقل ملاءمة بيتراجعوا (ص٧٩).' },
    { q: 'البيئة بتمنح الكائن صفات جديدة؟',
      opts: ['أيوه، البيئة بتضيف صفة', 'لأ، البيئة بتنتقي صفات موجودة أصلًا عند الأفراد', 'أيوه، لكن ببطء'], ans: 1,
      why: 'نقطة مهمة في الكتاب (ص٧٩): البيئة ما بتمنحش الكائن صفات جديدة، هي بتنتقي صفات موجودة أصلًا.' },
    { q: 'في مثال الأرانب (١٠٠ أرنب: ٦٠ سريع و٤٠ بطيء)، بعد الافتراس بقى ٥٠ سريع و١٠ بطيء. نسبة السرعة بقت كام؟',
      opts: ['٦٠٪', 'نحو ٨٣٪', '٤٠٪'], ans: 1,
      why: '٥٠ من ٦٠ إجمالي الأفراد = نحو ٨٣٪، لأن أصحاب الصفة النافعة كانت فرص بقائهم أكبر (ص٨٠).' },
    { q: 'الفرق الأساسي بين الانتخاب الطبيعي والصناعي؟',
      opts: ['الطبيعي البيئة بتختار تدريجيًا، والصناعي الإنسان بيختار صفات مرغوبة وممكن يحصل في وقت أقصر', 'الاتنين زي بعض', 'الصناعي بيحصل في الطبيعة لوحده'], ans: 0,
      why: 'في الطبيعي البيئة بتُبقي الأكثر تكيفًا عبر أزمنة طويلة، وفي الصناعي الإنسان بيختار الصفات المرغوبة وممكن يحصل في وقت أقصر (ص٨١).' },
    { q: 'إيه مخاطرة الانتخاب الصناعي المكثف؟',
      opts: ['بيقلل التنوع الوراثي مع تحسين السلالات وزيادة الإنتاج', 'بيزوّد التنوع الوراثي دايمًا', 'مالوش أي مخاطرة'], ans: 0,
      why: 'الكتاب (ص٨٢): الانتخاب الصناعي المكثف ممكن يقلل التنوع الوراثي مع تحسين السلالات وزيادة الإنتاج.' }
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
    if (!document.getElementById('azs-sel-css')) {
      var st = document.createElement('style');
      st.id = 'azs-sel-css';
      st.textContent = CSS;
      document.head.appendChild(st);
    }
    root.innerHTML = '';
    var store = readStore();
    var box = h('div', 'azs-sel');

    /* ------------------------ ١) الأرانب والافتراس ------------------------ */
    var c1 = h('div', 'card');
    c1.appendChild(h('h3', null, 'الأرانب والافتراس'));
    c1.appendChild(h('p', 'sub',
      'جماعة فيها ٦٠ أرنب سريع و٤٠ بطيء. زوّد شدة الافتراس وخلّي الأجيال تعدّي، وشوف نسبة السرعة بتتغيّر إزاي.'));

    var ctrls1 = h('div', 'ctrls');
    var dP = h('div', 'ctrl');
    var labP = h('label');
    labP.appendChild(document.createTextNode('شدة الافتراس: '));
    var outP = h('output');
    labP.appendChild(outP);
    var inP = document.createElement('input');
    inP.type = 'range'; inP.min = 0; inP.max = 10; inP.step = 1; inP.value = 6;
    inP.setAttribute('aria-label', 'شدة الافتراس');
    dP.appendChild(labP); dP.appendChild(inP);
    ctrls1.appendChild(dP);

    var dM = h('div', 'ctrl');
    var labM = h('label');
    labM.appendChild(document.createTextNode('موارد البيئة: '));
    var outM = h('output');
    labM.appendChild(outM);
    var inM = document.createElement('input');
    inM.type = 'range'; inM.min = 50; inM.max = 200; inM.step = 10; inM.value = 120;
    inM.setAttribute('aria-label', 'موارد البيئة');
    dM.appendChild(labM); dM.appendChild(inM);
    ctrls1.appendChild(dM);
    c1.appendChild(ctrls1);

    var bars1 = h('div', 'bars');
    var rowFast = h('div', 'barrow');
    var labFast = h('span');
    labFast.appendChild(document.createTextNode('سريع الحركة'));
    var valFast = h('span', null, '');
    labFast.appendChild(valFast);
    var trFast = h('div', 'track'); var fiFast = h('i', 'fast');
    trFast.appendChild(fiFast);
    rowFast.appendChild(labFast); rowFast.appendChild(trFast);

    var rowSlow = h('div', 'barrow');
    var labSlow = h('span');
    labSlow.appendChild(document.createTextNode('بطيء الحركة'));
    var valSlow = h('span', null, '');
    labSlow.appendChild(valSlow);
    var trSlow = h('div', 'track'); var fiSlow = h('i', 'slow');
    trSlow.appendChild(fiSlow);
    rowSlow.appendChild(labSlow); rowSlow.appendChild(trSlow);

    bars1.appendChild(rowFast); bars1.appendChild(rowSlow);
    c1.appendChild(bars1);

    var read1 = h('div', 'read');
    var kvG = h('div', 'kv'); var vG = h('b', null, '٠'); kvG.appendChild(vG); kvG.appendChild(h('span', null, 'الجيل'));
    var kvN = h('div', 'kv'); var vN = h('b', null, '١٠٠'); kvN.appendChild(vN); kvN.appendChild(h('span', null, 'عدد الأفراد'));
    var kvF = h('div', 'kv'); var vF = h('b', null, '٦٠٪'); kvF.appendChild(vF); kvF.appendChild(h('span', null, 'نسبة السرعة'));
    read1.appendChild(kvG); read1.appendChild(kvN); read1.appendChild(kvF);
    c1.appendChild(read1);

    var gens = h('div', 'gens');
    var genBars = [];
    for (var gi = 0; gi < 8; gi++) { var gb = h('i'); genBars.push(gb); gens.appendChild(gb); }
    c1.appendChild(gens);

    var row1 = h('div', 'row');
    var bNext = h('button', 'btn', 'جيل جديد');
    var bReset = h('button', 'btn ghost', 'من الأول');
    bNext.type = 'button'; bReset.type = 'button';
    row1.appendChild(bNext); row1.appendChild(bReset);
    c1.appendChild(row1);

    var note1 = h('div', 'note');
    c1.appendChild(note1);
    c1.appendChild(h('div', 'hint',
      'البيئة ما بتمنحش الأرنب سرعة جديدة؛ السرعة موجودة أصلًا عند أفراد، والافتراس بيصطاد البطيء أكتر، فالسرعة بتنتشر في الجماعة (ص٧٩–٨٠).'));

    var fast = 60, slow = 40, gen = 0, history = [60];

    function paint1() {
      var pred = parseFloat(inP.value);
      var res = parseFloat(inM.value);
      outP.textContent = ar(pred) + ' من ١٠';
      outM.textContent = ar(res) + ' فرد';
      var total = fast + slow;
      var pf = total ? Math.round(fast / total * 100) : 0;
      var ps = 100 - pf;
      valFast.textContent = ar(pf) + '٪';
      valSlow.textContent = ar(ps) + '٪';
      fiFast.style.width = pf + '%';
      fiSlow.style.width = ps + '%';
      vG.textContent = ar(gen);
      vN.textContent = ar(total);
      vF.textContent = ar(pf) + '٪';

      genBars.forEach(function (b, i) {
        var v = history[i];
        if (v == null) { b.style.height = '6px'; b.style.opacity = '.18'; b.style.background = '#9aa8a1'; }
        else { b.style.height = Math.max(8, Math.round(v * 0.6)) + 'px'; b.style.opacity = '1'; b.style.background = '#2f7d5d'; }
      });

      if (gen === 0) {
        note1.textContent = 'دي البداية: ٦٠ سريع و٤٠ بطيء، يعني ٦٠٪ سرعة. دوس «جيل جديد».';
      } else if (pf >= 95) {
        note1.textContent = 'السرعة بقت في كل الجماعة تقريبًا (' + ar(pf) + '٪). الصفة انتشرت لأن أصحابها عاشوا وأنجبوا أكتر (ص٨١).';
      } else {
        note1.textContent = 'بعد ' + ar(gen) + ' جيل، نسبة السرعة بقت ' + ar(pf) + '٪. كل جيل الافتراس بيشيل من البطيء أكتر، فالنسبة بتزيد (ص٨٠).';
      }
    }

    bNext.addEventListener('click', function () {
      var pred = parseFloat(inP.value);
      var res = parseFloat(inM.value);
      var total = fast + slow;
      var slowLoss = 0.06 + pred * 0.045;
      var fastLoss = 0.02 + pred * 0.012;
      var newFast = Math.round(fast * (1 - fastLoss));
      var newSlow = Math.round(slow * (1 - slowLoss));
      var cap = Math.round(res * 0.6);
      var newTotal = newFast + newSlow;
      if (newTotal > cap) {
        var k = cap / newTotal;
        newFast = Math.round(newFast * k);
        newSlow = Math.round(newSlow * k);
      }
      if (newFast + newSlow < 4) { newFast = 2; newSlow = 1; }
      fast = newFast; slow = newSlow; gen++;
      var t = fast + slow;
      history[Math.min(7, gen)] = Math.round(fast / t * 100);
      paint1();
      if (total === 0) return;
    });
    bReset.addEventListener('click', function () {
      fast = 60; slow = 40; gen = 0; history = [60];
      paint1();
    });
    inP.addEventListener('input', paint1);
    inM.addEventListener('input', paint1);
    paint1();
    box.appendChild(c1);

    /* -------------------------- ٢) الفراشات والبيئة -------------------------- */
    var c2 = h('div', 'card');
    c2.appendChild(h('h3', null, 'الفراشات والأشنات'));
    c2.appendChild(h('p', 'sub',
      'جذوع الأشجار لونها بيتغيّر مع التلوث. غيّر لون البيئة وشوف أي فراشة بتفضل تعيش.'));

    var modes2 = h('div', 'modes');
    var bLight = h('button', 'mode on', 'جذوع فاتحة');
    var bDark = h('button', 'mode', 'جذوع داكنة (تلوث)');
    bLight.type = 'button'; bDark.type = 'button';
    modes2.appendChild(bLight); modes2.appendChild(bDark);
    c2.appendChild(modes2);

    var bars2 = h('div', 'bars');
    var rowD = h('div', 'barrow');
    var labD = h('span');
    labD.appendChild(document.createTextNode('فراشات داكنة'));
    var valD = h('span', null, '');
    labD.appendChild(valD);
    var trD = h('div', 'track'); var fiD = h('i', 'dark');
    trD.appendChild(fiD);
    rowD.appendChild(labD); rowD.appendChild(trD);

    var rowL = h('div', 'barrow');
    var labL = h('span');
    labL.appendChild(document.createTextNode('فراشات فاتحة'));
    var valL = h('span', null, '');
    labL.appendChild(valL);
    var trL = h('div', 'track'); var fiL = h('i', 'light');
    trL.appendChild(fiL);
    rowL.appendChild(labL); rowL.appendChild(trL);
    bars2.appendChild(rowD); bars2.appendChild(rowL);
    c2.appendChild(bars2);

    var read2 = h('div', 'read');
    var kvG2 = h('div', 'kv'); var vG2 = h('b', null, '٠'); kvG2.appendChild(vG2); kvG2.appendChild(h('span', null, 'الجيل'));
    var kvN2 = h('div', 'kv'); var vN2 = h('b', null, '١٠٠'); kvN2.appendChild(vN2); kvN2.appendChild(h('span', null, 'عدد الأفراد'));
    var kvD2 = h('div', 'kv'); var vD2 = h('b', null, '١٠'); kvD2.appendChild(vD2); kvD2.appendChild(h('span', null, 'داكنة من الإجمالي'));
    read2.appendChild(kvG2); read2.appendChild(kvN2); read2.appendChild(kvD2);
    c2.appendChild(read2);

    var row2 = h('div', 'row');
    var bNext2 = h('button', 'btn', 'جيل جديد');
    var bReset2 = h('button', 'btn ghost', 'من الأول');
    bNext2.type = 'button'; bReset2.type = 'button';
    row2.appendChild(bNext2); row2.appendChild(bReset2);
    c2.appendChild(row2);

    var note2 = h('div', 'note');
    c2.appendChild(note2);
    c2.appendChild(h('div', 'hint',
      'بعد الثورة الصناعية تلوث الهواء سوّد جذوع الأشجار وخلّى الأشنات تختفي، فالفراشات الداكنة بقت أقل وضوحًا للمفترسات فزادت فرص بقائها (ص٨٠).'));

    var dark = 10, lightM = 90, envDark = false, gen2 = 0;

    function paint2() {
      var t = dark + lightM;
      var pd = t ? Math.round(dark / t * 1000) / 10 : 0;
      var pl = Math.round((100 - pd) * 10) / 10;
      valD.textContent = ar(String(pd).replace('.', '٫')) + '٪';
      valL.textContent = ar(String(pl).replace('.', '٫')) + '٪';
      fiD.style.width = pd + '%';
      fiL.style.width = (100 - pd) + '%';
      vG2.textContent = ar(gen2);
      vN2.textContent = ar(t);
      vD2.textContent = ar(dark) + ' من ' + ar(t);
      if (gen2 === 0) {
        note2.textContent = 'البداية: أغلب الفراشات فاتحة، وداكنة قليلة. اختار لون الجذوع وابدأ الأجيال.';
      } else if (envDark) {
        note2.textContent = 'على الجذوع الداكنة، الفراشة الفاتحة بتبان للمفترس، فالداكنة بتعيش أكتر وتزيد نسبتهم مع الأجيال (ص٨٠).';
      } else {
        note2.textContent = 'على الجذوع الفاتحة، الفراشة الداكنة بتبان للمفترس، فالفاتحة هي اللي بتعيش أكتر (ص٨٠).';
      }
    }
    bLight.addEventListener('click', function () { envDark = false; bLight.className = 'mode on'; bDark.className = 'mode'; paint2(); });
    bDark.addEventListener('click', function () { envDark = true; bDark.className = 'mode on'; bLight.className = 'mode'; paint2(); });
    bNext2.addEventListener('click', function () {
      gen2++;
      if (envDark) {
        dark = Math.max(3, Math.round(dark * 1.5 + 2));
        lightM = Math.max(3, Math.round(lightM * 0.55));
      } else {
        dark = Math.max(3, Math.round(dark * 0.55));
        lightM = Math.max(3, Math.round(lightM * 1.45 + 2));
      }
      if (dark + lightM > 1200) { dark = Math.round(dark * 0.5); lightM = Math.round(lightM * 0.5); }
      paint2();
    });
    bReset2.addEventListener('click', function () { dark = 10; lightM = 90; gen2 = 0; paint2(); });
    paint2();
    box.appendChild(c2);

    /* ------------------------- ٣) الانتخاب الصناعي ------------------------- */
    var c3 = h('div', 'card');
    c3.appendChild(h('h3', null, 'الانتخاب الصناعي'));
    c3.appendChild(h('p', 'sub',
      'هنا الإنسان هو اللي بيختار. اختار الصفة المرغوبة وشوف نسبتهم بتزيد في الأجيال الجاية.'));

    var modes3 = h('div', 'modes');
    var traits = [
      { id: 'milk', name: 'أبقار أكثر لبنًا' },
      { id: 'egg', name: 'دجاج أكثر بيضًا' },
      { id: 'fruit', name: 'ثمار أكبر' }
    ];
    var traitBtns = [];
    traits.forEach(function (t, i) {
      var b = h('button', 'mode' + (i === 0 ? ' on' : ''), t.name);
      b.type = 'button';
      b.addEventListener('click', function () {
        traitBtns.forEach(function (x) { x.className = 'mode'; });
        b.className = 'mode on';
        chosen = t.id;
        paint3();
      });
      traitBtns.push(b);
      modes3.appendChild(b);
    });
    c3.appendChild(modes3);

    var bars3 = h('div', 'bars');
    var rowT = h('div', 'barrow');
    var labT = h('span');
    labT.appendChild(document.createTextNode('أفراد فيها الصفة المرغوبة'));
    var valT = h('span', null, '');
    labT.appendChild(valT);
    var trT = h('div', 'track'); var fiT = h('i', 'fast');
    trT.appendChild(fiT);
    rowT.appendChild(labT); rowT.appendChild(trT);
    bars3.appendChild(rowT);
    c3.appendChild(bars3);

    var read3 = h('div', 'read');
    var kvG3 = h('div', 'kv'); var vG3 = h('b', null, '٠'); kvG3.appendChild(vG3); kvG3.appendChild(h('span', null, 'الجيل'));
    var kvC3 = h('div', 'kv'); var vC3 = h('b', null, '٢٠ من ١٠٠'); kvC3.appendChild(vC3); kvC3.appendChild(h('span', null, 'فيها الصفة'));
    read3.appendChild(kvG3); read3.appendChild(kvC3);
    c3.appendChild(read3);

    var row3 = h('div', 'row');
    var bNext3 = h('button', 'btn', 'جيل جديد');
    var bReset3 = h('button', 'btn ghost', 'من الأول');
    bNext3.type = 'button'; bReset3.type = 'button';
    row3.appendChild(bNext3); row3.appendChild(bReset3);
    c3.appendChild(row3);

    var note3 = h('div', 'note');
    c3.appendChild(note3);
    c3.appendChild(h('div', 'hint',
      'في الصناعي الإنسان بيختار الصفات المرغوبة ويزاوج أصحابها، فالنسبة بتزيد في وقت أقصر من الطبيعي، ومع التكثيف ممكن يقل التنوع الوراثي (ص٨١–٨٢).'));

    var chosen = 'milk', pct3 = 20, gen3 = 0;
    function paint3() {
      valT.textContent = ar(pct3) + '٪';
      fiT.style.width = pct3 + '%';
      vG3.textContent = ar(gen3);
      vC3.textContent = ar(pct3) + ' من ١٠٠';
      if (gen3 === 0) {
        note3.textContent = 'البداية: ٢٠٪ من الأفراد فيهم الصفة المرغوبة. دوس «جيل جديد» وشوف النسبة.';
      } else {
        note3.textContent = 'بعد ' + ar(gen3) + ' جيل من اختيار الإنسان، النسبة بقت ' + ar(pct3) + '٪. الإنسان بيسرّع اللي الطبيعة بتعمله ببطء (ص٨١).';
      }
    }
    bNext3.addEventListener('click', function () {
      gen3++;
      pct3 = Math.min(98, Math.round(pct3 * 1.45 + 4));
      paint3();
    });
    bReset3.addEventListener('click', function () { pct3 = 20; gen3 = 0; paint3(); });
    paint3();
    box.appendChild(c3);

    /* --------------------------- ٤) أشكال الدرس --------------------------- */
    var FIGS = [
      ['science-2-1-06.jpg', 'شكل (٦): نسبة الأرانب السريعة والبطيئة قبل الافتراس (٦٠٪ / ٤٠٪)', '٨٠'],
      ['science-2-1-05.jpg', 'شكل (٥): فراشات على جذوع فاتحة وجذوع داكنة', '٨٠'],
      ['science-2-1-02.jpg', 'شكل (٢): منحنى النمو', '٧٧'],
      ['science-2-1-01.jpg', 'الزرافة، مثال على الانتخاب الطبيعي', '٧٩'],
      ['science-2-1-07.jpg', 'شكل (٧): تربية الأبقار لإنتاج اللبن', '٨١'],
      ['science-2-1-08.jpg', 'جدول مقارنة بين الانتخاب الطبيعي والصناعي', '٨١']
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
      exWrap.appendChild(h('div', 'q', ar(ei + 1) + ') ' + e.q));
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
            fb.textContent = 'مش الإجابة. جرّب المحاكاة فوق وشوف الصفة بتنتشر إزاي، وبعدها اختار.';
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
      'المصدر: كتاب العلوم — الثالث الإعدادي — الترم الأول — ص٧٥–٨٤ (الجماعة الحيوية والسعة التحملية، الانتخاب الطبيعي والصناعي، التقنيات والبنوك الوراثية).'));
    root.appendChild(box);
  }

  NS.labs['lab-selection'] = {
    id: 'lab-selection',
    title: 'معمل الانتخاب الطبيعي والصناعي',
    unit: 'الوحدة الثالثة — تنوع الصفات',
    mount: mount
  };

  function auto() {
    var nodes = document.querySelectorAll('[data-science-lab="lab-selection"]');
    for (var i = 0; i < nodes.length; i++) mount(nodes[i]);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto);
  else auto();
})();
