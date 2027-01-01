/* =====================================================================
   معمل العلوم التفاعلي — وحدة التدخين ومخاطره
   ملف مستقل: لا يعتمد على أي مكتبة خارجية، ولا يلمس ملفات المحرك.
   الاستخدام عند الدمج:
     <script src="lab-smoking.js"></script>
     <div data-science-lab="lab-smoking"></div>
   أو: AzharScience.labs['lab-smoking'].mount(el)
   المصدر: كتاب العلوم — الثالث الإعدادي — الترم الأول — ص٢٥–٣٣
     ص٢٦ : تجربة القطن
     ص٢٧ : مكونات الدخان، العناصر الثقيلة والمشعة، مراحلها
     ص٢٨ : الحويصلات الهوائية، رئة المدخن
     ص٢٩ : القطران والنفاخ الرئوي، أول أكسيد الكربون، النيكوتين
     ص٣٠ : الإدمان، أعقاب السجائر، ثاني أكسيد الكربون
     ص٣١–٣٢ : التدخين الإلكتروني والسلبي، الوقاية
   كل اسم أو رقم هنا منقول من نص الكتاب بالصفحة المذكورة.
   الصور: مقصوصة من صفحات الكتاب نفسه (assets/figures/science/u1l3/).
   ===================================================================== */
(function () {
  'use strict';
  var NS = (window.AzharScience = window.AzharScience || { labs: {}, widgets: {} });
  if (!NS.labs) NS.labs = {};

  var IMG = window.AZ_U1L3_IMG || 'assets/figures/science/u1l3/';
  var STORE = 'azs-lab-smoking:v1';

  function h(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }
  function ltr(t) { return '<span class="azs-smk-ltr" dir="ltr">' + t + '</span>'; }
  function ar(n) {
    var d = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
    return String(n).replace(/\d/g, function (x) { return d[+x]; });
  }

  var CSS = [
    '.azs-smk{font-family:"Segoe UI",Tahoma,"Noto Naskh Arabic",serif;direction:rtl;color:#12211b;}',
    '.azs-smk *{box-sizing:border-box;}',
    '.azs-smk .card{background:#fff;border:1px solid #e6e1d3;border-radius:20px;padding:16px;margin-bottom:14px;}',
    '.azs-smk h3{margin:0 0 6px;font-size:17px;color:#0c3a2d;}',
    '.azs-smk .sub{font-size:12.5px;color:#6c7c74;line-height:1.8;margin:0;}',
    '.azs-smk .ltr{direction:ltr;unicode-bidi:isolate;display:inline-block;}',
    '.azs-smk .pg{font-size:11px;color:#a5831f;border:1px solid #e6d29a;background:#fdf6e3;border-radius:999px;padding:1px 7px;white-space:nowrap;}',
    /* بطاقات المواد */
    '.azs-smk .chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:14px;max-width:100%;}',
    '.azs-smk .chip{border:1px solid #e6e1d3;background:#f7f4ec;color:#0c3a2d;border-radius:12px;padding:7px 10px;',
    'font-size:12px;font-family:inherit;cursor:pointer;max-width:100%;white-space:nowrap;}',
    '.azs-smk .chip.on{background:#0c3a2d;color:#fff;border-color:#0c3a2d;}',
    '.azs-smk .info{margin-top:12px;background:#f7f4ec;border:1px solid #e6e1d3;border-radius:14px;padding:12px 13px;',
    'font-size:12.5px;line-height:1.9;min-height:78px;}',
    '.azs-smk .info b{color:#0c3a2d;}',
    '.azs-smk .row{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:12px;}',
    /* تجربة القطن */
    '.azs-smk .cotton{height:120px;border-radius:16px;margin-top:14px;position:relative;overflow:hidden;',
    'background:#fbfaf6;border:1px solid #e6e1d3;transition:background .5s ease,box-shadow .4s ease;}',
    '.azs-smk .cotton .hint{position:absolute;inset:auto 0 0 0;background:linear-gradient(180deg,rgba(12,58,45,0),rgba(12,58,45,.72));color:#fff;font-size:11.5px;padding:14px 10px 7px;text-align:center;}',
    '.azs-smk .cotton i{position:absolute;border-radius:50%;background:radial-gradient(circle at 40% 35%,rgba(60,42,20,.95),rgba(30,20,10,.85));',
    'opacity:0;transition:opacity .45s ease,transform .45s ease;transform:scale(.4);}',
    '.azs-smk .cotton i.on{opacity:1;transform:scale(1);}',
    '.azs-smk .btn{background:#0c3a2d;color:#fff;border:0;border-radius:12px;padding:9px 15px;font-size:12.5px;font-family:inherit;cursor:pointer;}',
    '.azs-smk .btn.ghost{background:#f7f4ec;color:#0c3a2d;border:1px solid #e6e1d3;}',
    '.azs-smk .btn[disabled]{opacity:.45;cursor:default;}',
    '.azs-smk .cnt{font-size:12.5px;color:#15523f;font-weight:700;}',
    /* الرئة */
    '.azs-smk .ctrls{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:14px;}',
    '.azs-smk .ctrl{background:#f7f4ec;border:1px solid #e6e1d3;border-radius:14px;padding:10px 12px;}',
    '.azs-smk .ctrl label{display:flex;justify-content:space-between;gap:8px;font-size:12.5px;font-weight:700;color:#15523f;margin-bottom:8px;}',
    '.azs-smk .ctrl output{color:#c8a53c;font-variant-numeric:tabular-nums;}',
    '.azs-smk input[type=range]{width:100%;accent-color:#15523f;}',
    '.azs-smk .alv{display:grid;grid-template-columns:repeat(10,1fr);gap:5px;margin-top:14px;direction:ltr;}',
    '.azs-smk .alv span{display:block;padding-top:100%;border-radius:50%;background:#eef4f1;border:1px solid #cfe0d8;transition:background .35s,border-color .35s,transform .35s;}',
    '.azs-smk .alv span.tar{background:#cbb48a;border-color:#a8916a;}',
    '.azs-smk .alv span.broken{background:#8e6a52;border-color:#6b4c39;transform:scale(.78);}',
    '.azs-smk .read{display:flex;gap:10px;margin-top:14px;flex-wrap:wrap;}',
    '.azs-smk .kv{flex:1 1 30%;background:#f7f4ec;border:1px solid #e6e1d3;border-radius:12px;padding:9px 10px;text-align:center;}',
    '.azs-smk .kv b{display:block;font-size:16px;color:#0c3a2d;font-variant-numeric:tabular-nums;}',
    '.azs-smk .kv span{font-size:11px;color:#6c7c74;}',
    '.azs-smk .stage{margin-top:12px;font-size:13px;line-height:1.9;background:#eef7f2;border:1px solid #cbe7d9;border-radius:12px;padding:10px 12px;color:#1d5b43;}',
    '.azs-smk .note{font-size:11.5px;color:#6c7c74;margin-top:10px;line-height:1.8;}',
    /* الصور */
    '.azs-smk .figs{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px;}',
    '.azs-smk figure{margin:0;background:#f7f4ec;border:1px solid #e6e1d3;border-radius:14px;overflow:hidden;}',
    '.azs-smk figure img{display:block;width:100%;height:104px;object-fit:cover;background:#fff;}',
    '.azs-smk .card>figure img{height:auto;max-height:190px;object-fit:contain;}',
    '.azs-smk figcaption{font-size:11px;color:#6c7c74;padding:7px 9px;line-height:1.6;}',
    /* التمارين */
    '.azs-smk .q{font-size:13.5px;font-weight:700;line-height:1.8;margin-bottom:9px;}',
    '.azs-smk .opt{display:block;width:100%;text-align:right;border:1px solid #e6e1d3;background:#f7f4ec;border-radius:12px;',
    'padding:9px 11px;margin-bottom:7px;font-size:13px;font-family:inherit;cursor:pointer;color:#12211b;}',
    '.azs-smk .opt:hover{background:#fff;}',
    '.azs-smk .opt.ok{background:#2f7d5d;border-color:#2f7d5d;color:#fff;}',
    '.azs-smk .opt.bad{background:#fbe9e5;border-color:#b4452f;color:#b4452f;}',
    '.azs-smk .fb{display:none;font-size:12.5px;line-height:1.8;border-radius:12px;padding:10px 12px;margin-top:4px;}',
    '.azs-smk .fb.show{display:block;}',
    '.azs-smk .fb.ok{background:#eef7f2;border:1px solid #cbe7d9;color:#1d5b43;}',
    '.azs-smk .fb.bad{background:#fdf1ee;border:1px solid #f2d3cb;color:#8e3a28;}',
    '.azs-smk .exnav{display:flex;justify-content:space-between;align-items:center;margin-top:10px;gap:10px;}',
    '.azs-smk .prog{font-size:12px;color:#6c7c74;}',
    '.azs-smk .src{font-size:11px;color:#6c7c74;margin-top:8px;line-height:1.7;}',
    '@media (max-width:430px){.azs-smk .ctrls{grid-template-columns:1fr;}.azs-smk .figs{grid-template-columns:1fr;}}'
  ].join('');

  /* ---------------------------- مكونات الدخان ---------------------------- */
  var PARTS = [
    { n: 'النيكوتين', p: '٢٧',
      d: 'مركب عضوي طبيعي قلوي، بيتبخر بالحرارة وبيختلط بالدخان، وبيوصل للمخ بسرعة. هو المسؤول عن الإدمان، وبيزيد معدل ضربات القلب وضغط الدم وبيضيّق الأوعية الدموية.',
      x: 'المخ والقلب والأوعية الدموية' },
    { n: 'القطران', p: '٢٧–٢٩',
      d: 'سائل لزج من نواتج احتراق السكريات والبروتينات والألياف، بيترسب على الجدار الداخلي للحويصلات الهوائية.',
      x: 'الحويصلات الهوائية' },
    { n: 'أول أكسيد الكربون', p: '٢٩',
      d: 'بيرتبط بهيموجلوبين الدم بمعدل أسرع بكثير من الأكسجين، فبتقل نسبة الأكسجين المحمولة في الدم للأنسجة.',
      x: 'الدم والأكسجين' },
    { n: 'العناصر الثقيلة', p: '٢٧',
      d: 'الكادميوم والرصاص والزرنيخ موجودين في التبغ، وليهم ضرر سمّي.',
      x: 'سمّية عامة' },
    { n: 'البولونيوم ٢١٠', p: '٢٧',
      d: 'عنصر مشع موجود بكميات قليلة في التبغ، وبيساهم في الضرر الإشعاعي لرئة المدخن.',
      x: 'الرئة' },
    { n: 'غازات مهيجة', p: '٢٧',
      d: 'سيانيد الهيدروجين وأكاسيد النيتروجين والأمونيا، كلها غازات في الدخان.',
      x: 'الشعب والأنسجة' }
  ];

  /* ------------------------------ التمارين ------------------------------ */
  var EX = [
    { q: 'إيه المادة اللي مسؤولة عن الإدمان في دخان التبغ؟',
      opts: ['القطران', 'النيكوتين', 'أول أكسيد الكربون'], ans: 1,
      why: 'النيكوتين مركب بيوصل للمخ بسرعة وبيحفّز إحساس مؤقت بالراحة، فبيدفع لتكرار التدخين (ص٢٧ و٣٠).' },
    { q: 'القطران بيترسب فين بالظبط؟',
      opts: ['على الجدار الداخلي للحويصلات الهوائية', 'على جدار المعدة', 'في الكبد'], ans: 0,
      why: 'القطران سائل لزج بيترسب على الجدار الداخلي للحويصلات الهوائية (ص٢٧–٢٩).' },
    { q: 'النفاخ الرئوي بيحصل إمتى؟',
      opts: ['لما جدر الحويصلات تتمزق وتتحول لتجاويف كبيرة مترهلة', 'لما يزيد عدد الحويصلات', 'لما يقل ضغط الدم'], ans: 0,
      why: 'القطران بيفقد أنسجة الرئة مرونتها، فجدر الحويصلات تتمزق وتتحول لتجاويف كبيرة مترهلة فتقل مساحة التبادل (ص٢٩).' },
    { q: 'أول أكسيد الكربون بيضر إزاي؟',
      opts: ['بيزود الأكسجين في الدم', 'بيرتبط بالهيموجلوبين أسرع من الأكسجين فتقل نسبة الأكسجين للأنسجة', 'بيذوب في الماء'], ans: 1,
      why: 'بيرتبط بالهيموجلوبين بمعدل أسرع بكثير من الأكسجين، فبتقل نسبة الأكسجين المحمولة للأنسجة (ص٢٩).' },
    { q: 'ليه دخان طرف السيجارة المشتعلة أخطر على غير المدخنين؟',
      opts: ['لأنه أبرد', 'لأنه فيه تركيزات أعلى من الغازات السامة والمسرطنة لأنه ما بيعديش على فلتر السيجارة', 'لأنه أخف'], ans: 1,
      why: 'دخان طرف السيجارة المشتعلة فيه تركيزات أعلى من الغازات السامة والمسرطنة لأنه ما بيعديش على فلتر السيجارة (ص٣٢).' }
  ];

  /* --------------------- التقدّم: مفتاح مُصدَّر ومُتحقَّق --------------------- */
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
    if (!document.getElementById('azs-smk-css')) {
      var st = document.createElement('style');
      st.id = 'azs-smk-css';
      st.textContent = CSS;
      document.head.appendChild(st);
    }
    root.innerHTML = '';
    var store = readStore();

    var box = h('div', 'azs-smk');

    /* ------------------------- ١) مكونات الدخان ------------------------- */
    var c1 = h('div', 'card');
    c1.appendChild(h('h3', null, 'معمل التدخين: إيه اللي جوّه السيجارة؟'));
    c1.appendChild(h('p', 'sub',
      'دخان التبغ مش حاجة واحدة، ده خليط فيه مواد كتير، كل واحدة ليها ضرر مختلف. اختار مادة وشوف بتعمل إيه وبتضر إيه في الجسم.'));
    var chips = h('div', 'chips');
    var info = h('div', 'info', 'اختار مادة من اللي فوق.');
    var chipEls = [];
    PARTS.forEach(function (P, i) {
      var b = h('button', 'chip', P.n);
      b.type = 'button';
      b.addEventListener('click', function () {
        chipEls.forEach(function (x) { x.className = 'chip'; });
        b.className = 'chip on';
        info.innerHTML = '';
        var head = h('div');
        head.appendChild(h('b', null, P.n + ' '));
        var pg = h('span', 'pg', 'ص ' + P.p);
        head.appendChild(pg);
        info.appendChild(head);
        info.appendChild(h('div', null, P.d));
        info.appendChild(h('div', 'note', 'بيضر: ' + P.x + '.'));
      });
      chipEls.push(b);
      chips.appendChild(b);
    });
    c1.appendChild(chips);
    c1.appendChild(info);
    c1.appendChild(h('div', 'src',
      'المصدر: ص٢٧ (مكونات الدخان والعناصر الثقيلة والمشعة)، وص٢٩ (أول أكسيد الكربون والنيكوتين).'));
    box.appendChild(c1);

    /* -------------------------- ٢) تجربة القطن -------------------------- */
    var c2 = h('div', 'card');
    c2.appendChild(h('h3', null, 'تجربة القطن'));
    c2.appendChild(h('p', 'sub',
      'زجاجة بلاستيكية بيمرّر الدخان فيها على قطعة قطن. كل سيجارة بتعدّي، القطن بيسجّل اللي فيها.'));
    var cotton = h('div', 'cotton');
    var spots = [];
    for (var i = 0; i < 26; i++) {
      var s = h('i');
      var sz = 16 + Math.round(Math.random() * 22);
      s.style.width = sz + 'px';
      s.style.height = sz + 'px';
      s.style.left = Math.round(Math.random() * 92) + '%';
      s.style.top = Math.round(Math.random() * 80) + '%';
      spots.push(s);
      cotton.appendChild(s);
    }
    var cottonHint = h('div', 'hint', 'لسه فاضي. جرّب تمرّر أول سيجارة');
    cotton.appendChild(cottonHint);
    c2.appendChild(cotton);
    var row2 = h('div', 'row');
    var bSmoke = h('button', 'btn', 'مرّر سيجارة');
    bSmoke.type = 'button';
    var bReset = h('button', 'btn ghost', 'من الأول');
    bReset.type = 'button';
    var cnt = h('div', 'cnt', 'عدد السجائر: ٠');
    row2.appendChild(bSmoke); row2.appendChild(bReset); row2.appendChild(cnt);
    c2.appendChild(row2);
    var c2note = h('div', 'note',
      'القطن بيبدأ أبيض، وبعد ما الدخان يعدّي عليه بيتحول للون الداكن أو البني، لأن نواتج الاحتراق بتترسب بين أليافه (ص٢٦). نفس اللي بيحصل في الرئة.');
    c2.appendChild(c2note);
    var cfig = h('figure');
    cfig.style.margin = '12px 0 0';
    var cimg = document.createElement('img');
    cimg.src = IMG + 'f3-cotton.jpg';
    cimg.alt = 'قطعة القطن قبل وبعد مرور الدخان عليها في التجربة';
    cimg.loading = 'lazy';
    cfig.appendChild(cimg);
    var ccap = h('figcaption', null, 'تجربة القطن في الكتاب: القطن قبل وبعد مرور الدخان عليه ');
    ccap.appendChild(h('span', 'pg', 'ص ٢٦'));
    cfig.appendChild(ccap);
    c2.appendChild(cfig);

    var smoked = 0;
    function paintCotton() {
      cottonHint.style.display = smoked === 0 ? 'block' : 'none';
      var shown = Math.min(spots.length, Math.round(smoked * 2));
      spots.forEach(function (el, k) { el.className = k < shown ? 'on' : ''; });
      var dark = Math.min(1, smoked / 12);
      cotton.style.background = 'rgb(' + Math.round(252 - dark * 96) + ',' +
        Math.round(250 - dark * 106) + ',' + Math.round(244 - dark * 116) + ')';
      cnt.textContent = 'عدد السجائر: ' + ar(smoked);
      bSmoke.disabled = smoked >= 12;
      c2note.textContent = smoked === 0
        ? 'القطن لسه أبيض. مرّر أول سيجارة وشوف اللون بيتغيّر إزاي (ص٢٦).'
        : (smoked < 4
          ? 'القطن بدأ يتلون من نواتج الاحتراق اللي بقت محبوسة بين أليافه (ص٢٦).'
          : 'القطن بقى داكن أو بني. ده اللي بيترسب في الحويصلات الهوائية مع كل سيجارة (ص٢٦ و٢٨).');
    }
    bSmoke.addEventListener('click', function () { if (smoked < 12) { smoked++; paintCotton(); } });
    bReset.addEventListener('click', function () { smoked = 0; paintCotton(); });
    paintCotton();
    box.appendChild(c2);

    /* ------------------------ ٣) الرئة على المدى ------------------------ */
    var c3 = h('div', 'card');
    c3.appendChild(h('h3', null, 'الرئة على المدى الطويل'));
    c3.appendChild(h('p', 'sub',
      'غيّر عدد السجائر في اليوم وعدد السنين، وشوف اللي بيحصل للحويصلات الهوائية ومساحة تبادل الغازات.'));

    var ctrls = h('div', 'ctrls');
    function mkCtrl(labelTxt, min, max, val, unit) {
      var d = h('div', 'ctrl');
      var lab = h('label');
      lab.appendChild(document.createTextNode(labelTxt));
      var out = h('output', null, ar(val) + ' ' + unit);
      lab.appendChild(out);
      var inp = document.createElement('input');
      inp.type = 'range'; inp.min = min; inp.max = max; inp.step = 1; inp.value = val;
      inp.setAttribute('aria-label', labelTxt);
      d.appendChild(lab); d.appendChild(inp);
      ctrls.appendChild(d);
      return { inp: inp, out: out, unit: unit };
    }
    var cig = mkCtrl('عدد السجائر في اليوم', 0, 40, 20, 'سيجارة');
    var yrs = mkCtrl('عدد السنين', 0, 40, 10, 'سنة');
    c3.appendChild(ctrls);

    var alv = h('div', 'alv');
    var cells = [];
    for (var k = 0; k < 40; k++) { var cell = h('span'); cells.push(cell); alv.appendChild(cell); }
    c3.appendChild(alv);

    var read = h('div', 'read');
    var kv1 = h('div', 'kv'); var v1 = h('b', null, '٠'); kv1.appendChild(v1); kv1.appendChild(h('span', null, 'إجمالي السجائر'));
    var kv2 = h('div', 'kv'); var v2 = h('b', null, '٠٪'); kv2.appendChild(v2); kv2.appendChild(h('span', null, 'حويصلات متأثرة'));
    var kv3 = h('div', 'kv'); var v3 = h('b', null, 'سليمة'); kv3.appendChild(v3); kv3.appendChild(h('span', null, 'حالة الرئة'));
    read.appendChild(kv1); read.appendChild(kv2); read.appendChild(kv3);
    c3.appendChild(read);

    var stage = h('div', 'stage', '');
    c3.appendChild(stage);
    c3.appendChild(h('div', 'note',
      'الرسم ده بيوضح الفكرة اللي في الكتاب: القطران بيترسب على جدار الحويصلات، والأنسجة بتفقد مرونتها، وجدر الحويصلات بتتمزق وتتحول لتجاويف كبيرة مترهلة فتقل مساحة التبادل (ص٢٨–٢٩). الأرقام اللي فوق حساب لإجمالي السجائر، مش قياس طبي.'));

    function paintLung() {
      var n = parseInt(cig.inp.value, 10) || 0;
      var y = parseInt(yrs.inp.value, 10) || 0;
      cig.out.textContent = ar(n) + ' سيجارة';
      yrs.out.textContent = ar(y) + ' سنة';
      var total = n * 365 * y;
      var MAXT = 40 * 365 * 40;
      var load = Math.min(1, Math.pow(total / MAXT, 0.55));
      var tarCount = Math.round(load * 40);
      var brokenCount = Math.min(tarCount, Math.round(Math.max(0, load - 0.62) / 0.38 * 22));

      cells.forEach(function (c, idx) {
        c.className = idx < tarCount ? (idx < brokenCount ? 'broken' : 'tar') : '';
      });

      v1.textContent = ar(total);
      var pct = Math.round(tarCount / 40 * 100);
      v2.textContent = ar(pct) + '٪';
      var stateTxt, stageTxt;
      if (total === 0) {
        stateTxt = 'سليمة';
        stageTxt = 'الرئة الطبيعية لونها وردي، وحويصلاتها رقيقة الجدر ومساحة سطحها كبيرة، وده اللي بيسمح بتبادل الغازات (ص٢٨).';
      } else if (pct < 30) {
        stateTxt = 'قطران خفيف';
        stageTxt = 'القطران بدأ يترسب على الجدار الداخلي للحويصلات، والرئة بتبقى أغمق من الرئة الطبيعية (ص٢٨–٢٩).';
      } else if (pct < 65) {
        stateTxt = 'قطران مترسب';
        stageTxt = 'القطران اتكثف على جدر الحويصلات، والأنسجة بدأت تفقد مرونتها، فبيقل تبادل الغازات (ص٢٩).';
      } else {
        stateTxt = 'نفاخ رئوي';
        stageTxt = 'جدر الحويصلات اتمزقت وتحولت لتجاويف كبيرة مترهلة، فقلت مساحة تبادل الغازات، ومعاها ضيق تنفس مزمن وسعال مستمر (ص٢٨–٢٩).';
      }
      v3.textContent = stateTxt;
      stage.textContent = stageTxt;
    }
    cig.inp.addEventListener('input', paintLung);
    yrs.inp.addEventListener('input', paintLung);
    paintLung();
    box.appendChild(c3);

    /* ---------------------------- ٤) الصور ---------------------------- */
    var c4 = h('div', 'card');
    c4.appendChild(h('h3', null, 'اللي بيحصل جوه الرئة'));
    c4.appendChild(h('p', 'sub', 'صور من درس التدخين نفسه.'));
    var figs = h('div', 'figs');
    [['f9-lungs.jpg', 'رئة سليمة ورئة مدخنة، والفرق في اللون', '٢٨'],
      ['f10-alveoli.jpg', 'الحويصلات الهوائية والشعيرات الدموية، مكان تبادل الغازات', '٢٨'],
      ['f8-xray.jpg', 'أشعة لرئة مدخن', '٢٩'],
      ['f11-artery.jpg', 'تصلب الشرايين: لويحة دهنية سدّت تجويف الشريان', '٢٩']
    ].forEach(function (f) {
      var fig = h('figure');
      var img = document.createElement('img');
      img.src = IMG + f[0];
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

    /* --------------------------- ٥) التمارين --------------------------- */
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
      var head = h('div', 'q', (ei + 1) + ') ' + e.q);
      exWrap.appendChild(head);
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
            fb.textContent = 'مش الإجابة. راجع المادة اللي فوق وشوف هي بتضر إيه، وجرّب تاني.';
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
      'المصدر: كتاب العلوم — الثالث الإعدادي — الترم الأول — ص٢٥–٣٣ (الدخان ومكوناته، الحويصلات والنفاخ الرئوي، التدخين السلبي والإلكتروني، الوقاية).'));
    root.appendChild(box);
  }

  NS.labs['lab-smoking'] = {
    id: 'lab-smoking',
    title: 'معمل التدخين ومخاطره',
    unit: 'الوحدة الأولى — التدخين ومخاطره',
    mount: mount
  };

  function auto() {
    var nodes = document.querySelectorAll('[data-science-lab="lab-smoking"]');
    for (var i = 0; i < nodes.length; i++) mount(nodes[i]);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto);
  else auto();
})();
