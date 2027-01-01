/* =====================================================================
   redox-anim-science — الأكسدة والاختزال بالحركة
   ---------------------------------------------------------------------
   الطبقة الرابعة من شرح «حركة التفاعلات والذرات والإلكترونات».
   الإلكترون هو البطل: بيخرج من ذرة الخارصين ويسافر في مسار واضح لحد
   أيون النحاس، اللي بياخده ويتحول لذرة نحاس حمراء تترسب على الساق،
   ولون المحلول الأزرق بيزول تدريجيًا — كل ده بنشاط ٦ في الكتاب (ص٨)
   وبشرح الأكسدة والاختزال في الكتاب نفسه (ص١٢–١٣).

   ملف مستقل: صفر مكتبات، صفر طلبات شبكة، ومش بيلمس أي ملف محرك
   ولا أي ملف من الطبقات التانية.

   الاستخدام عند الدمج:
     <script src="redox-anim-science.js"></script>
     <div data-science-lab="redox-anim"></div>
   أو بالنداء المباشر:
     AzharScience.labs['redox-anim'].mount(el)

   المصدر: كتاب العلوم «اكتشف وتعلم» — الصف الثالث الإعدادي — الترم الأول
   2026/2027 (وزارة التربية والتعليم)، الوحدة الأولى:
     ص٨   نشاط ٦: الخارصين + محلول كبريتات النحاس الأزرق، والمعادلة،
          ولون المحلول «عديم اللون»، والنحاس «أحمر» المترسب.
     ص١٢  «تفاعلات الأكسدة والاختزال»: الرجوع لنشاط ٦، شكل ٢٤،
          المعادلة Zn⁰ + Cu²⁺SO₄²⁻ → Zn²⁺SO₄²⁻ + Cu⁰↓، ونصف تفاعل الأكسدة.
     ص١٣  نصف تفاعل الاختزال، تعريفات الأكسدة والاختزال والعامل المؤكسد
          والعامل المختزل، شكل ٢٥، و«قيم فمك»: Mg + Br₂ → MgBr₂.
     ص١٤  أسئلة تقييم الدرس: س٥ (Mg + 2HCl → MgCl₂ + H₂) في ضوء فقد
          واكتساب الإلكترونات، وس٢/٤: الخارصين عامل مختزل مع كبريتات النحاس.
   ===================================================================== */
(function () {
  'use strict';

  var NS = (window.AzharScience = window.AzharScience || { labs: {}, widgets: {} });
  if (!NS.labs) NS.labs = {};

  var CSS_ID = 'an-redox-css';

  /* نفس توكنز وألوان التطبيق (lab-chem-language.js) */
  var CSS = [
    '.an-redox{--em:#0c3a2d;--em2:#15523f;--em3:#1d6b52;--gold:#c8a53c;--gold2:#efdca6;--cream:#f7f4ec;',
    '--paper:#fff;--ink:#12211b;--muted:#6c7c74;--line:#e6e1d3;--ok:#2f7d5d;--bad:#b4452f;',
    'font-family:"Segoe UI",Tahoma,"Cairo","Noto Naskh Arabic",sans-serif;direction:rtl;text-align:right;',
    'color:var(--ink);background:var(--paper);border:1px solid var(--line);border-radius:22px;padding:14px 14px 12px;',
    'max-width:760px;margin:0 auto;box-shadow:0 2px 10px rgba(12,58,45,.06);}',
    '.an-redox *{box-sizing:border-box;}',
    '.an-redox-h{color:var(--em);font-weight:700;font-size:16.5px;margin:0 0 3px;line-height:1.5}',
    '.an-redox-sub{margin:0 0 10px;font-size:12.5px;line-height:1.8;color:var(--muted)}',
    '.an-redox-tabs{display:flex;gap:6px;margin:0 0 10px;flex-wrap:wrap}',
    '.an-redox-tab{flex:1 1 0;min-width:120px;padding:8px 10px;border-radius:11px;border:1px solid var(--line);',
    'background:var(--cream);color:var(--em2);font-family:inherit;font-size:12.5px;font-weight:700;cursor:pointer;line-height:1.4}',
    '.an-redox-tab[aria-selected="true"]{background:var(--em);color:#fff;border-color:var(--em)}',
    '.an-redox-stage{position:relative;width:100%;border-radius:16px;background:linear-gradient(180deg,#fbfaf6,#f2f6f3);',
    'border:1px solid var(--line);overflow:hidden;touch-action:manipulation}',
    '.an-redox-cv{display:block;width:100%;height:auto;cursor:pointer}',
    '.an-redox-cap{margin:9px 2px 0;min-height:40px;font-size:12.5px;line-height:1.75;color:var(--em2);font-weight:600}',
    '.an-redox-count{display:flex;align-items:stretch;gap:8px;margin:8px 0 0}',
    '.an-redox-cbox{flex:1 1 0;background:var(--cream);border:1px solid var(--line);border-radius:13px;padding:7px 9px;text-align:center}',
    '.an-redox-cnum{display:block;font-size:21px;font-weight:800;color:var(--em);line-height:1.25;',
    'transform-origin:50% 50%;will-change:transform;font-variant-numeric:tabular-nums;transition:none}',
    '.an-redox-clab{display:block;font-size:11px;color:var(--muted);line-height:1.5}',
    '.an-redox-cbox.gain .an-redox-cnum{color:#1f5fa8}',
    '.an-redox-cbox.lose .an-redox-cnum{color:#8c2f22}',
    '.an-redox-same{display:flex;align-items:center;justify-content:center;font-size:19px;font-weight:800;color:var(--gold);padding:0 2px}',
    '.an-redox-half{display:grid;gap:6px;margin:10px 0 0}',
    '.an-redox-hrow{display:flex;align-items:center;gap:8px;border-radius:12px;padding:7px 10px;border:1px solid var(--line);background:#fff}',
    '.an-redox-hrow.ox{border-color:#e2c6bd;background:#fdf3ef}',
    '.an-redox-hrow.red{border-color:#c6d6e6;background:#eff5fb}',
    '.an-redox-tag{font-size:11px;font-weight:800;padding:2px 8px;border-radius:999px;white-space:nowrap}',
    '.an-redox-hrow.ox .an-redox-tag{background:#b4452f;color:#fff}',
    '.an-redox-hrow.red .an-redox-tag{background:#1f5fa8;color:#fff}',
    '.an-redox-f{direction:ltr;unicode-bidi:isolate;text-align:left;font-family:"Segoe UI",Tahoma,Arial,sans-serif;',
    'font-size:13.5px;font-weight:700;letter-spacing:.2px;flex:1 1 auto}',
    '.an-redox-eqline{margin:10px 0 0;padding:8px 10px;border-radius:12px;background:#fbf8ef;border:1px dashed var(--gold);',
    'direction:ltr;unicode-bidi:isolate;text-align:center;font-family:"Segoe UI",Tahoma,Arial,sans-serif;',
    'font-size:13.5px;font-weight:700;color:var(--em)}',
    '.an-redox-marks{margin:8px 0 0;font-size:12px;line-height:1.8;color:var(--em2)}',
    '.an-redox-row{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0 0;align-items:center}',
    '.an-redox-btn{padding:8px 15px;border-radius:11px;border:1px solid var(--em3);background:var(--em);color:#fff;',
    'font-family:inherit;font-size:12.5px;font-weight:700;cursor:pointer}',
    '.an-redox-btn.ghost{background:#fff;color:var(--em2);border-color:var(--line)}',
    '.an-redox-btn[disabled]{opacity:.45;cursor:default}',
    '.an-redox-steps{display:flex;gap:5px;align-items:center;margin-inline-start:auto}',
    '.an-redox-dot{width:16px;height:16px;border-radius:50%;background:var(--line);border:0;padding:0;cursor:pointer}',
    '.an-redox-dot[aria-current="true"]{background:var(--gold);transform:scale(1.25)}',
    '.an-redox-video{position:relative;width:100%;height:100%;min-height:520px;padding:0;border:0;border-radius:0;box-shadow:none;max-width:none;background:transparent;overflow:hidden}',
    '.an-redox-video .an-redox-stage{position:absolute;inset:0;border:0;border-radius:0;background:transparent;display:block}',
    '.an-redox-video .an-redox-cv{display:block;width:100%;height:100%}',
    '.an-redox-bigcap{position:absolute;left:0;right:0;bottom:0;margin:0;padding:34px 16px 22px;font-size:23px;line-height:1.55;font-weight:800;',
    'color:#0c3a2d;text-align:center;background:linear-gradient(180deg,rgba(247,244,236,0) 0%,rgba(247,244,236,.90) 34%,#f7f4ec 100%)}',
    '.an-redox-src{margin:9px 0 0;font-size:10.5px;line-height:1.7;color:var(--muted)}',
    '.an-redox-src b{font-weight:700;color:var(--em2)}',
    '.an-redox-inl{direction:ltr;unicode-bidi:isolate;display:inline-block;font-family:"Segoe UI",Tahoma,Arial,sans-serif;font-weight:700}',
    '.an-redox-pill{display:inline-block;direction:ltr;unicode-bidi:isolate;font-family:"Segoe UI",Tahoma,Arial,sans-serif;',
    'font-size:11.5px;font-weight:700;background:#fff;border:1px solid var(--line);border-radius:999px;padding:1px 7px;margin:0 2px}'
  ].join('');

  /* ------------------------------ البيانات ------------------------------ */
  /* كل رقم هنا من الكتاب: الصفحة والصيغة والحالة اللونية */
  var SCENES = [
    {
      id: 'zn-cu',
      tab: 'الخارصين والنحاس',
      metalAr: 'خارصين', metalSym: 'Zn', metalIon: 'Zn²⁺',
      ionSym: 'Cu²⁺', atomSym: 'Cu',
      ionAr: 'أيونات النحاس', atomAr: 'نحاس', ionOne: 'أيون النحاس', atomOne: 'النحاس',
      lostLabel: 'إلكترونات فقدها الخارصين', gainedLabel: 'إلكترونات اكتسبها النحاس',
      solutionFrom: [46, 108, 194], solutionTo: [233, 242, 238],
      solutionName: 'محلول كبريتات النحاس الأزرق',
      depositColor: '#b4452f',
      product: 'deposit',
      oxLabel: 'أكسدة: فقد إلكترونات',
      redLabel: 'اختزال: اكتساب إلكترونات',
      halfOx: 'Zn → Zn²⁺ + 2e⁻',
      halfRed: 'Cu²⁺ + 2e⁻ → Cu',
      eq: 'Zn(s) + CuSO₄(aq) → ZnSO₄(aq) + Cu(s)↓',
      marks: 'علامات نشاط ٦ (ص٨): لون المحلول الأزرق بيزول تدريجيًا ويبقى عديم اللون، والنحاس الأحمر بيترسب على الساق، والخارصين بيتآكل وبيتحول لأيونات <span class="an-redox-inl">Zn²⁺</span> في المحلول.',
      src: 'المصدر: الكتاب ص٨ (نشاط ٦ والمعادلة واللون «عديم اللون» و«أحمر»)، وص١٢–١٣ (شكل ٢٤، شكل ٢٥، والتعريفات)، وص١٤ (س٢/٤: الخارصين عامل مختزل).'
    },
    {
      id: 'mg-hcl',
      tab: 'الماغنسيوم والحمض',
      metalAr: 'ماغنسيوم', metalSym: 'Mg', metalIon: 'Mg²⁺',
      ionSym: 'H⁺', atomSym: 'H₂',
      ionAr: 'أيونات الهيدروجين', atomAr: 'غاز الهيدروجين', ionOne: 'أيون الهيدروجين', atomOne: 'الهيدروجين',
      lostLabel: 'إلكترونات فقدها الماغنسيوم', gainedLabel: 'إلكترونات اكتسبها الهيدروجين',
      solutionFrom: [238, 244, 240], solutionTo: [232, 240, 244],
      solutionName: 'حمض الهيدروكلوريك المخفف',
      depositColor: '#7fd39b',
      product: 'gas',
      oxLabel: 'أكسدة: فقد إلكترونات',
      redLabel: 'اختزال: اكتساب إلكترونات',
      halfOx: 'Mg → Mg²⁺ + 2e⁻',
      halfRed: '2H⁺ + 2e⁻ → H₂',
      eq: 'Mg(s) + 2HCl(aq) → MgCl₂(aq) + H₂(g)↑',
      marks: 'علامات نشاط ٢ (ص٥): فقاعات غاز الهيدروجين بتتصاعد من شريط الماغنسيوم، والماغنسيوم بيتآكل ويدوب في الحمض.',
      src: 'المصدر: الكتاب ص٥ (نشاط ٢ والمعادلة)، وص١٤ (س٥: وضّح الأكسدة والاختزال في هذا التفاعل في ضوء فقد واكتساب الإلكترونات).'
    }
  ];

  /* ------------------------------ أدوات ------------------------------ */
  var AR = '٠١٢٣٤٥٦٧٨٩';
  function arNum(n) { return String(n).replace(/[0-9]/g, function (d) { return AR.charAt(+d); }); }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function h(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }
  function styleOnce() {
    if (document.getElementById(CSS_ID)) return;
    var st = document.createElement('style');
    st.id = CSS_ID; st.textContent = CSS; document.head.appendChild(st);
  }
  function rgb(c) { return 'rgb(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ')'; }
  function mix(a, b, t) { return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; }

  /* ------------------------------ الهندسة ------------------------------ */
  var W = 360, H = 330;
  var BK, ROD, SITE, ION_SPOTS, DRIFT, DEPOSIT;
  var PARTS = null;
  var GEO_LAND = {
    W: 360, H: 330,
    BK: { x0: 30, x1: 330, yTop: 104, yBot: 306, yLiq: 136, r: 14 },
    ROD: { x0: 116, x1: 144, yTop: 62, yBot: 238 },
    SITE: { x: 147, y: 196 },
    ION: [{ x: 250, y: 200 }, { x: 286, y: 252 }, { x: 230, y: 268 }, { x: 278, y: 172 }],
    DRIFT: [{ x: 180, y: 284 }, { x: 216, y: 296 }, { x: 262, y: 292 }, { x: 306, y: 284 }],
    DEP: [{ x: 147, y: 214 }, { x: 147, y: 228 }, { x: 147, y: 202 }, { x: 147, y: 240 }]
  };
  /* إطار طولي للموبايل: نفس المشهد بس أطول عشان يملأ الشاشة */
  var GEO_TALL = {
    W: 360, H: 779,
    BK: { x0: 26, x1: 334, yTop: 118, yBot: 748, yLiq: 172, r: 20 },
    ROD: { x0: 112, x1: 148, yTop: 56, yBot: 600 },
    SITE: { x: 151, y: 420 },
    ION: [{ x: 258, y: 330 }, { x: 300, y: 520 }, { x: 214, y: 560 }, { x: 274, y: 240 }],
    DRIFT: [{ x: 180, y: 660 }, { x: 232, y: 690 }, { x: 300, y: 630 }, { x: 318, y: 676 }],
    DEP: [{ x: 151, y: 402 }, { x: 151, y: 438 }, { x: 151, y: 366 }, { x: 151, y: 472 }]
  };
  function setGeom(tall) {
    var g = tall ? GEO_TALL : GEO_LAND;
    W = g.W; H = g.H; BK = g.BK; ROD = g.ROD; SITE = g.SITE;
    ION_SPOTS = g.ION; DRIFT = g.DRIFT; DEPOSIT = g.DEP;
    PARTS = null;
  }
  setGeom(false);

  function quad(a, c, b, s) {
    var u = 1 - s;
    return { x: u * u * a.x + 2 * u * s * c.x + s * s * b.x, y: u * u * a.y + 2 * u * s * c.y + s * s * b.y };
  }
  function ctrl(a, b, i) { return { x: (a.x + b.x) / 2 + 16 + (i % 2) * 10, y: Math.max(a.y, b.y) + 42 }; }


  /* ---------------------- الصوت: مدد حقيقية لكل مشهد ---------------------- */
  var AUDIO_DUR = {
    n1: 6.88, n2: 7.32, n3: 4.92, n4: 4.60, n5: 5.36, n6: 4.32, n7: 6.04, n8: 5.80, n9: 7.52,
    m1: 5.44, m2: 5.28, m3: 5.84, m4: 6.36
  };
  var AUDIO_GAP = 0.22;
  var AUDIO_IDS = {
    'zn-cu': ['n1', 'n2', 'n3', 'n4', 'n5', 'n6', 'n7', 'n8', 'n9'],
    'mg-hcl': ['m1', 'm2', 'm3', 'm4']
  };
  /* أي جملة تبدأ عندها مرحلة الحركة، وأي جملة تبدأ عندها مرحلة النتيجة */
  var AUDIO_PHASE = {
    'zn-cu': { intro: 'n3', segEnd: 'n6' },
    'mg-hcl': { intro: 'm2', segEnd: 'm4' }
  };
  var NARR = {
    n1: 'بصّ معايا. الساق دي خارصين، ومغموسة في محلول كبريتات النحاس الأزرق.',
    n2: 'تخيّل الساق كلها ذرات خارصين ورا بعض، والمحلول فيه أيونات نحاس كتير.',
    n3: 'الخارصين بيسيب إلكترونين، وبيديهم لأيونات النحاس اللي جنبه.',
    n4: 'شوف الإلكترونين ماشيين في مسار واضح، لحد أيون النحاس.',
    n5: 'أيون النحاس خد الإلكترونين، وبقى نحاس أحمر. لاحظ الفرق.',
    n6: 'والنحاس الأحمر بيرسّب على الساق، طبقة ورا طبقة.',
    n7: 'وبصّ على اللون: الأزرق بيخف بالتدريج، لحد ما يبقى عديم اللون.',
    n8: 'يعني اللي فقد إلكترونات اتأكسد، واللي خدها اتختزل. واضحة؟',
    n9: 'الخارصين هنا عامل مختزل، وأيون النحاس عامل مؤكسد. خد بالك من الفرق.',
    m1: 'تعالى نشوف مثال تاني من الكتاب: ماغنسيوم في حمض هيدروكلوريك مخفف.',
    m2: 'الماغنسيوم بيسيب إلكترونين، والهيدروجين بياخدهم ويتحول لغاز.',
    m3: 'شوف الفقاعات: غاز الهيدروجين بيطلع، والماغنسيوم بيتآكل في الحمض.',
    m4: 'الماغنسيوم عامل مختزل، والهيدروجين عامل مؤكسد. تمام؟'
  };
  function beatsFor(sceneId, base) {
    var ids = AUDIO_IDS[sceneId] || [];
    var t = 0, out = [];
    for (var i = 0; i < ids.length; i++) {
      var d = AUDIO_DUR[ids[i]] || 0;
      out.push({ id: ids[i], t0: +t.toFixed(3), t1: +(t + d).toFixed(3), text: NARR[ids[i]] || '', src: (base || '') + ids[i] + '.mp3' });
      t += d + (i < ids.length - 1 ? AUDIO_GAP : 0);
    }
    return out;
  }
  function audioMap(base) {
    var m = {};
    for (var k in AUDIO_IDS) if (AUDIO_IDS.hasOwnProperty(k)) m[k] = { beats: beatsFor(k, base) };
    return m;
  }

  /* ------------------------------ المشهد ------------------------------ */
  function Scene(root, scene, opts) {
    this.root = root; this.sc = scene; this.opts = opts || {};
    this.video = !!this.opts.video;
    this.tall = !!this.opts.video;
    setGeom(!!this.opts.video);
    /* إلكترونين بس: ذرة خارصين واحدة، مطابق للمعادلة Zn → Zn²⁺ + 2e⁻ */
    this.transfers = this.opts.transfers || 1;
    this.seg = this.opts.seg || 5.0;
    this.intro = this.opts.intro != null ? this.opts.intro : 4.0;
    this.hold = this.opts.hold != null ? this.opts.hold : 3.0;
    this.cycle = this.intro + this.transfers * this.seg;
    this.duration = this.opts.duration || (this.cycle + this.hold);
    this.t = 0; this.playing = !this.video; this.focus = 0; this.focusAt = 0;
    this.raf = 0; this.visible = true; this.reduced = false;
    this.audio = null; this.audioBeat = -1;
    this.step = 0;
    /* كاميرا + قياس أداء + انتقال بين المشاهد */
    this.cam = { x: W / 2, y: H / 2, z: 1 };
    this.dt = 1 / 60;
    this.perf = { n: 0, sum: 0, max: 0, psum: 0, pmax: 0 };
    this.snap = null; this.transT = 1;
    this.roll1 = null; this.roll2 = null; this.lastLost = 0; this.lastGain = 0;
  }

  Scene.prototype.build = function () {
    var self = this, sc = this.sc;
    var wrap = h('div', 'an-redox');
    this.wrap = wrap;

    /* نسخة الفيديو: المشهد مالي الكادر + كابشن واحد كبير بس */
    if (this.video) {
      wrap.className = 'an-redox an-redox-video';
      var st0 = h('div', 'an-redox-stage');
      var cv0 = document.createElement('canvas');
      cv0.className = 'an-redox-cv';
      cv0.setAttribute('data-fs-noscale', '1');
      st0.appendChild(cv0);
      wrap.appendChild(st0);
      this.cv = cv0; this.ctx = cv0.getContext('2d'); this.stage = st0;
      this.bigcap = h('p', 'an-redox-bigcap', '');
      wrap.appendChild(this.bigcap);
      this.root.innerHTML = '';
      this.root.appendChild(wrap);
      this.resize();
      if (typeof ResizeObserver === 'function') {
        var ro0 = new ResizeObserver(function () { self.resize(); self.paint(); });
        ro0.observe(st0);
        this.ro = ro0;
      }
      this.initAudio();
      this.applyAudioTimeline();
      this.beats = this.opts.beats || (this.audioSpec && this.audioSpec.beats) || [];
      this.sync();
      return this;
    }

    wrap.appendChild(h('h3', 'an-redox-h', 'الأكسدة والاختزال: الإلكترون بيسافر'));
    if (!this.video) {
      var sub = h('p', 'an-redox-sub',
        'الإلكترون هو البطل. اتفرّج على ذرة ' + sc.metalAr + ' وهي بتفقد إلكترونين، ' +
        'والإلكترونين بيسافروا في مسار واضح لحد ' + sc.ionOne + '، ' +
        'اللي بياخدهم ويتحول لـ' + sc.atomOne + '. دوس على الإلكترون تشوف هو رايح فين.');
      wrap.appendChild(sub);
    }

    /* التابات: المثال الأول من الكتاب والمثال التاني */
    if (!this.video) {
      var tabs = h('div', 'an-redox-tabs');
      this.tabs = [];
      SCENES.forEach(function (s, i) {
        var b = h('button', 'an-redox-tab', s.tab);
        b.type = 'button';
        b.setAttribute('role', 'tab');
        b.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
        b.onclick = function () { if (self.onScene) self.onScene(i); };
        tabs.appendChild(b);
        self.tabs.push(b);
      });
      wrap.appendChild(tabs);
    }

    var stage = h('div', 'an-redox-stage');
    var cv = document.createElement('canvas');
    cv.className = 'an-redox-cv';
    cv.setAttribute('data-fs-noscale', '1');
    cv.setAttribute('role', 'img');
    cv.setAttribute('aria-label', 'رسم متحرك: ذرة ' + sc.metalAr + ' بتفقد إلكترونين وأيون ' + sc.ionSym + ' بياخدهم');
    stage.appendChild(cv);
    wrap.appendChild(stage);
    this.cv = cv; this.ctx = cv.getContext('2d'); this.stage = stage;

    /* عدّاد الإلكترونات */
    var count = h('div', 'an-redox-count');
    var b1 = h('div', 'an-redox-cbox lose');
    var n1 = h('span', 'an-redox-cnum', '٠');
    b1.appendChild(n1);
    b1.appendChild(h('span', 'an-redox-clab', sc.lostLabel));
    var eq = h('div', 'an-redox-same', '=');
    var b2 = h('div', 'an-redox-cbox gain');
    var n2 = h('span', 'an-redox-cnum', '٠');
    b2.appendChild(n2);
    b2.appendChild(h('span', 'an-redox-clab', sc.gainedLabel));
    count.appendChild(b1); count.appendChild(eq); count.appendChild(b2);
    wrap.appendChild(count);
    this.n1 = n1; this.n2 = n2;

    /* نصفي التفاعل */
    var half = h('div', 'an-redox-half');
    var r1 = h('div', 'an-redox-hrow ox');
    r1.appendChild(h('span', 'an-redox-tag', 'أكسدة'));
    r1.appendChild(h('span', 'an-redox-f', sc.halfOx));
    var r2 = h('div', 'an-redox-hrow red');
    r2.appendChild(h('span', 'an-redox-tag', 'اختزال'));
    r2.appendChild(h('span', 'an-redox-f', sc.halfRed));
    half.appendChild(r1); half.appendChild(r2);
    wrap.appendChild(half);

    wrap.appendChild(h('div', 'an-redox-eqline', sc.eq));

    var cap = h('p', 'an-redox-cap', '');
    wrap.appendChild(cap);
    this.cap = cap;

    if (!this.video) {
      var marks = h('p', 'an-redox-marks', '');
      marks.innerHTML = sc.marks;
      wrap.appendChild(marks);

      var row = h('div', 'an-redox-row');
      this.playBtn = h('button', 'an-redox-btn', 'وقفة');
      this.playBtn.type = 'button';
      this.playBtn.onclick = function () { self.toggle(); };
      var again = h('button', 'an-redox-btn ghost', 'من الأول');
      again.type = 'button';
      again.onclick = function () { self.seek(0); self.playing = true; self.sync(); };
      row.appendChild(this.playBtn);
      row.appendChild(again);

      this.stepRow = h('div', 'an-redox-steps');
      this.dots = [];
      for (var i = 0; i < 4; i++) {
        var d = h('button', 'an-redox-dot');
        d.type = 'button';
        d.setAttribute('aria-label', 'خطوة ' + arNum(i + 1));
        d.onclick = (function (k) { return function () { self.step = k; self.renderSteps(); }; })(i);
        this.stepRow.appendChild(d);
        this.dots.push(d);
      }
      row.appendChild(this.stepRow);
      wrap.appendChild(row);
    }

    wrap.appendChild(h('p', 'an-redox-src', sc.src));
    this.root.innerHTML = '';
    this.root.appendChild(wrap);

    this.resize();
    if (typeof ResizeObserver === 'function') {
      var ro = new ResizeObserver(function () { self.resize(); self.paint(); });
      ro.observe(stage);
      this.ro = ro;
    }

    /* اللمس: تدوس على الإلكترون تشوف رايح فين */
    var tap = function (ev) {
      ev.preventDefault();
      var r = cv.getBoundingClientRect();
      var p = (ev.touches && ev.touches[0]) || ev;
      var x = (p.clientX - r.left) * (W / r.width);
      var y = (p.clientY - r.top) * (H / r.height);
      self.tap(x, y);
    };
    cv.addEventListener('click', tap);
    cv.addEventListener('touchstart', tap, { passive: false });

    /* reduced motion */
    this.mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    this.setReduced(!!(this.mq && this.mq.matches));
    if (this.mq) {
      var onMq = function () { self.setReduced(!!self.mq.matches); };
      if (this.mq.addEventListener) this.mq.addEventListener('change', onMq);
      else if (this.mq.addListener) this.mq.addListener(onMq);
    }

    /* وقفة لما يخرج من الشاشة */
    if (typeof IntersectionObserver === 'function') {
      this.io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { self.visible = e.isIntersecting; });
        self.sync();
      }, { threshold: 0.05 });
      this.io.observe(stage);
    }
    this.onVis = function () { self.sync(); };
    document.addEventListener('visibilitychange', this.onVis);
    /* ملء الشاشة: بنعيد الرسم على المقاس المتاح بدل ما نكبّر بصريًا */
    var self2 = this;
    this.onFs = function (e) {
      var d = (e && e.detail) || {};
      if (d.fullscreen === false || (!d.width && !d.height)) self2.clearFullscreen();
      else self2.setFullscreen(d.width, d.height);
    };
    this.onWinResize = function () { self2.resize(self2.fsBox || undefined); };
    if (this.root) this.root.addEventListener('azhar:fullscreen', this.onFs);
    document.addEventListener('azhar:fullscreen', this.onFs);
    window.addEventListener('azhar:fullscreen', this.onFs);
    window.addEventListener('resize', this.onWinResize);

    this.initAudio();
    this.applyAudioTimeline();
    this.sync();
    return this;
  };

  /* المقاس: بياخد صندوق مفروض (ملء الشاشة) أو مقاس الحاوية، وبيرسم على طول */
  Scene.prototype.resize = function (forced) {
    var box = forced || this.fsBox || null;
    var availW = (box && box.w) || this.stage.clientWidth || 340;
    var availH = (box && box.h) || 0;
    var cssW = availH ? Math.min(availW, availH * (W / H)) : availW;
    if (!(cssW > 0)) cssW = 340;
    var cssH = cssW * (H / W);
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    this.cv.width = Math.round(cssW * dpr);
    this.cv.height = Math.round(cssH * dpr);
    this.cv.style.width = cssW + 'px';
    this.cv.style.height = cssH + 'px';
    /* مفيش سكيل على الكانفس نفسه: بيعيد الرسم على المقاس الحقيقي */
    this.cv.style.transform = 'none';
    this.dprUsed = dpr; this.cssW = cssW; this.cssH = cssH;
    this.k = (cssW * dpr) / W;
    this.paint();
  };

  /* ملء الشاشة: azhar:fullscreen + resize بتوع المحرّك */
  Scene.prototype.setFullscreen = function (w, h) {
    var d = (window.__azharFs && window.__azharFs()) || null;
    var vw = Number(w) || (d && d.width) || window.innerWidth || 390;
    var vh = Number(h) || (d && d.height) || window.innerHeight || 844;
    /* شاشة طويلة؟ نستخدم إطار الموبايل الطولي عشان المشهد يملأ الشاشة فعلًا */
    var wantTall = (vh / vw) > 1.4;
    if (wantTall !== this.tall) {
      this.tall = wantTall; setGeom(wantTall);
      this.cam = { x: W / 2, y: H / 2, z: 1 };
    }
    this.fsBox = { w: vw, h: vh };
    this.resize(this.fsBox);
  };
  Scene.prototype.clearFullscreen = function () {
    this.fsBox = null;
    if (this.tall !== this.video) {
      this.tall = this.video; setGeom(this.video);
      this.cam = { x: W / 2, y: H / 2, z: 1 };
    }
    this.resize();
  };

  /* الصوت: ملف واحد للمشهد أو مقاطع مربوطة بخطوات، بيمشي مع الأنيميشن بالظبط */
  Scene.prototype.pickAudio = function () {
    var a = this.opts.audio;
    if (!a) return null;
    var key = (this.sc && this.sc.id) || '';
    if (a[key]) return a[key];
    var norm = key.replace(/[^a-z]/gi, '');
    for (var k in a) {
      if (!a.hasOwnProperty(k)) continue;
      if (k.replace(/[^a-z]/gi, '') === norm) return a[k];
    }
    if (a.src || a.beats) return a;  /* ملف واحد لكل المشاهد */
    return null;
  };

  /* المدد الحقيقية بتحكم الخط الزمني: كل جملة بتبدأ مع خطوتها */
  Scene.prototype.applyAudioTimeline = function () {
    var sp = this.audioSpec;
    if (!sp || !sp.beats || !sp.beats.length) return;
    var ph = AUDIO_PHASE[(this.sc && this.sc.id) || ''] || null;
    var last = sp.beats[sp.beats.length - 1];
    var total = last.t1;
    if (this.opts.duration == null) this.duration = total;
    if (ph) {
      var t0 = null, t1b = null, i;
      for (i = 0; i < sp.beats.length; i++) {
        if (sp.beats[i].id === ph.intro) t0 = sp.beats[i].t0;
        if (sp.beats[i].id === ph.segEnd) t1b = sp.beats[i].t0;
      }
      if (t0 != null && this.opts.intro == null) this.intro = t0;
      if (t0 != null && t1b != null && this.opts.seg == null) this.seg = t1b - t0;
      if (t1b != null && this.opts.hold == null) this.hold = total - t1b;
      this.cycle = this.intro + this.transfers * this.seg;
      if (this.opts.duration == null) this.duration = this.cycle + this.hold;
    }
  };

  Scene.prototype.initAudio = function () {
    var a = this.pickAudio();
    if (!a) return;
    this.audioSpec = (typeof a === 'string') ? { src: a } : a;
    this.audioBeats = (this.audioSpec && this.audioSpec.beats) || null;
    if (this.video) return;  /* نسخة التصوير: الـbeats للكابشن بس، مفيش تشغيل */
    if (this.audioBeats && this.audioBeats.length) {
      this.audio = new Audio();
      this.audio.preload = 'auto';
      this.audio.src = this.audioBeats[0].src;
    } else if (this.audioSpec && this.audioSpec.src) {
      this.audio = new Audio(this.audioSpec.src);
      this.audio.preload = 'auto';
    }
    if (this.audio) {
      this.audio.setAttribute('playsinline', '');
      this.audio.loop = false;
      this.audio.volume = (this.audioSpec && this.audioSpec.volume != null) ? this.audioSpec.volume : 1;
    }
  };

  Scene.prototype.audioSync = function (run) {
    var a = this.audio; if (!a) return;
    if (this.audioHold) { if (!a.paused) { try { a.pause(); } catch (e) {} } return; }
    if (this.audioBeats) {
      var i = -1;
      for (var k = 0; k < this.audioBeats.length; k++) if (this.t >= this.audioBeats[k].t0) i = k;
      if (i !== this.audioBeat) {
        this.audioBeat = i;
        if (i >= 0) {
          a.src = this.audioBeats[i].src;
          try { a.currentTime = Math.max(0, this.t - this.audioBeats[i].t0); } catch (e) {}
        }
      }
      if (i < 0) { if (!a.paused) { try { a.pause(); } catch (e) {} } return; }
    } else if (this.audioSpec && this.audioSpec.offset) {
      var want = Math.max(0, this.t - this.audioSpec.offset);
      if (run && Math.abs(a.currentTime - want) > 0.35) { try { a.currentTime = want; } catch (e) {} }
    }
    if (run) {
      if (a.paused) {
        var self3 = this;
        var pr = a.play();
        if (pr && pr.catch) pr.catch(function () {
          /* المتصفح منع التشغيل التلقائي: بنستنى أول لمسة من المستخدم */
          if (!self3.audioUnlock) {
            self3.audioUnlock = function () {
              self3.audioUnlock = null;
              if (self3.playing && self3.audio) self3.audioSync(true);
            };
            document.addEventListener('pointerdown', self3.audioUnlock, { once: true });
            document.addEventListener('keydown', self3.audioUnlock, { once: true });
          }
        });
      }
    } else if (!a.paused) { try { a.pause(); } catch (e) {} }
  };

  Scene.prototype.setReduced = function (on) {
    this.reduced = on;
    if (this.stepRow) this.stepRow.style.display = on ? 'flex' : 'none';
    if (this.playBtn) this.playBtn.style.display = on ? 'none' : '';
    this.sync();
  };

  Scene.prototype.sync = function () {
    var run = this.playing && !this.reduced && this.visible && !document.hidden;
    if (run && !this.raf) {
      var self = this, last = 0;
      var loop = function (ts) {
        if (!self.playing || self.reduced || !self.visible || document.hidden) { self.raf = 0; return; }
        if (last) {
          var d = Math.min((ts - last) / 1000, 0.05);
          self.t += d; self.dt = d;
          if (self.perf) { self.perf.n++; self.perf.sum += d * 1000; if (d * 1000 > self.perf.max) self.perf.max = d * 1000; }
        }
        last = ts;
        if (self.t > self.duration) self.t = self.t % self.duration;
        if (self.transT < 1) self.transT = Math.min(1, self.transT + self.dt / 0.42);
        if (self.audio) self.audioSync(true);
        var t0 = performance.now();
        self.paint();
        if (self.perf) { var pd = performance.now() - t0; self.perf.psum += pd; if (pd > self.perf.pmax) self.perf.pmax = pd; }
        self.raf = requestAnimationFrame(loop);
      };
      this.raf = requestAnimationFrame(loop);
    } else if (!run && this.raf) {
      cancelAnimationFrame(this.raf); this.raf = 0;
    }
    if (this.playBtn) this.playBtn.textContent = this.playing ? 'وقفة' : 'تشغيل';
    this.audioSync(!!run);
    if (this.reduced) this.renderSteps();
  };

  Scene.prototype.toggle = function () { this.playing = !this.playing; this.sync(); };

  Scene.prototype.setTf = function (el, v) {
    var s = 'scale(' + v.toFixed(2) + ')';
    if (el.__tf !== s) { el.__tf = s; el.style.transform = s; }
  };

  Scene.prototype.seek = function (t) { this.t = clamp(t, 0, this.duration); this.dt = 1 / 60; this.paint(); if (this.audio && !this.playing) this.audioSync(false); };

  Scene.prototype.renderSteps = function () {
    /* الخطوات الأربعة: قبل البدء / الخارصين فقد الإلكترونين / النحاس أخدهم / النتيجة ٢ = ٢ */
    var marks = [this.intro * 0.55, this.intro + this.seg * 0.30, this.intro + this.seg * 0.64, this.duration];
    this.seek(marks[clamp(this.step, 0, 3)]);
    if (this.dots) for (var i = 0; i < this.dots.length; i++) this.dots[i].setAttribute('aria-current', i === this.step ? 'true' : 'false');
  };

  Scene.prototype.tap = function (x, y) {
    var st = this.state();
    var hit = null;
    for (var i = 0; i < st.electrons.length; i++) {
      var e = st.electrons[i];
      if ((e.x - x) * (e.x - x) + (e.y - y) * (e.y - y) < 26 * 26) { hit = e; break; }
    }
    if (hit) {
      this.focus = 1; this.focusAt = this.t;
      var sc = this.sc;
      var fm = function (x) { return '<span class="an-redox-inl">' + x + '</span>'; };
      this.cap.innerHTML = 'الإلكترون ده خارج من ذرة ' + sc.metalAr + ' وماشي في المسار المتقطّع لحد ' +
        fm(sc.ionSym) + '، وهناك هيتاخد ويتحول لـ' + fm(sc.atomSym) + '. المسار مرسوم لكامل من الساق لحد الأيون.';
      this.paint();
      return;
    }
    this.toggle();
  };

  Scene.prototype.state = function () {
    var el = this.t - this.intro, n = this.transfers, seg = this.seg;
    var overall = clamp(el / (n * seg), 0, 1);
    var lost = 0, gained = 0, deposits = 0;
    var electrons = [], ions = [], atoms = [], znIons = [], bubbles = [], zinc = null, active = -1;
    if (el >= 0) active = Math.min(n - 1, Math.floor(el / seg));
    for (var i = 0; i < n; i++) {
      var ui = clamp((el - i * seg) / seg, 0, 1);
      var spot = ION_SPOTS[i % ION_SPOTS.length];
      var dep = DEPOSIT[i % DEPOSIT.length];
      var drift = DRIFT[i % DRIFT.length];
      var c = ctrl(SITE, spot, i);
      var m = clamp((ui - 0.50) / 0.16, 0, 1);          /* مورفينج: أيون → ذرة نحاس */
      var v = ease(clamp((ui - 0.66) / 0.24, 0, 1));    /* الذرة بتسافر ناحية الساق */
      var io = {
        x: lerp(spot.x, dep.x, v), y: lerp(spot.y, dep.y, v), ox: spot.x, oy: spot.y,
        i: i, ui: ui, m: m, v: v, fresh: ui > 0.50 && ui < 0.62
      };
      ions.push(io);
      if (v >= 0.999) deposits++;
      for (var j = 0; j < 2; j++) {
        var t0 = 0.14 + 0.12 * j, t1 = 0.50 + 0.12 * j;
        if (ui >= t0 && ui <= t1) {
          var q = (ui - t0) / (t1 - t0);
          var pp = quad(SITE, c, spot, q);
          electrons.push({ x: pp.x, y: pp.y, a: SITE, b: spot, c: c, i: i, j: j, q: q });
        }
      }
      lost += (ui >= 0.14 ? 1 : 0) + (ui >= 0.26 ? 1 : 0);
      gained += (ui >= 0.50 ? 1 : 0) + (ui >= 0.62 ? 1 : 0);
      if (ui >= 0.62 && this.sc.product === 'gas') {
        for (var g = 0; g < 3; g++) {
          var ph = ((el - (i * seg + seg * 0.62)) / 1.5 + g * 0.34) % 1;
          if (ph < 0) continue;
          bubbles.push({
            x: spot.x + (g === 0 ? -10 : g === 1 ? 10 : 2) + Math.sin(ph * 9 + i + g) * 5,
            y: lerp(spot.y, BK.yLiq - 16, ph), r: 3.2 + 5.4 * ph,
            a: ph > 0.82 ? Math.max(0, (1 - ph) / 0.18) : Math.min(1, ph * 6)
          });
        }
      }
      /* ذرة الخارصين: بتصغر وبتتحول لأيون وبتدوب في المحلول */
      var zm = clamp(ui / 0.30, 0, 1);
      var wz = ease(clamp((ui - 0.16) / 0.66, 0, 1));
      zinc = { x: lerp(SITE.x + 2, drift.x, wz), y: lerp(SITE.y, drift.y, wz), m: zm, w: wz, i: i };
    }
    /* أيونات الخارصين اللي دخلت المحلول: بتملا الجزء السفلي بحركة هادية (الإطار الطولي بس) */
    if (this.tall) {
      var zsp = [{ x: 92, y: 600 }, { x: 236, y: 646 }, { x: 302, y: 566 }, { x: 150, y: 706 }];
      for (var zk = 0; zk < zsp.length; zk++) {
        var zph = this.t * 0.22 + zk * 1.7;
        znIons.push({
          x: zsp[zk].x + Math.sin(zph) * 6,
          y: zsp[zk].y + Math.cos(zph * 0.8) * 9,
          a: clamp((overall - 0.42) / 0.26, 0, 1)
        });
      }
    }
    return {
      el: el, overall: overall, lost: lost, gained: gained, electrons: electrons, ions: ions,
      atoms: atoms, znIons: znIons, bubbles: bubbles, deposits: deposits,
      zinc: zinc, active: active, done: el >= n * seg
    };
  };

  /* ------------------------------ كاميرا ------------------------------ */
  Scene.prototype.camTarget = function (st) {
    var u = st.overall, tx = W / 2, ty = H / 2, tz = 1;
    if (st.el < 0) {                                   /* (١) الذرة بتتبني: كاميرا قريبة جدًا */
      var k = clamp(this.t / Math.max(this.intro, 0.001), 0, 1), e = ease(k);
      tx = SITE.x - 8; ty = SITE.y - 4;
      tz = lerp(2.9, 2.35, e);
    } else if (u < 0.16) {                             /* (٢) الكاميرا تبعد: الذرات متجمّعة على الساق */
      var e2 = ease(clamp(u / 0.16, 0, 1));
      tx = lerp(SITE.x - 8, 160, e2); ty = lerp(SITE.y - 4, 178, e2);
      tz = lerp(2.35, 1.42, e2);
    } else if (u < 0.5) {                              /* (٣) التفاعل: متابعة الإلكترونين */
      var el0 = st.electrons[0], el1 = st.electrons[1];
      var px = el0 ? (el1 ? (el0.x + el1.x) / 2 : el0.x) : SITE.x;
      var py = el0 ? (el1 ? (el0.y + el1.y) / 2 : el0.y) : SITE.y;
      tx = lerp(SITE.x, px, 0.6); ty = lerp(SITE.y, py, 0.6); tz = 1.55;
    } else if (u < 0.72) {                             /* قرب من أيون النحاس */
      var io = st.ions[0] || ION_SPOTS[0];
      tx = io.x; ty = io.y; tz = 1.66;
    } else if (u < 0.92) {                             /* مع النحاس لحد الساق */
      var io2 = st.ions[0] || DEPOSIT[0];
      tx = lerp(io2.x, W / 2, 0.3); ty = lerp(io2.y, H / 2, 0.3); tz = 1.35;
    } else {                                           /* (٤) خروج: المشهد كامل واللون الحقيقي */
      tx = W / 2; ty = H / 2; tz = 1.0;
    }
    if (this.tall && tz > 1.05) tz = 1 + (tz - 1) * 0.62;   /* إطار طولي: كادر أوسع شوية */
    var hw = W / (2 * tz), hh = H / (2 * tz);
    return { x: clamp(tx, hw, W - hw), y: clamp(ty, hh, H - hh), z: tz };
  };

  function springOut(p) { return 1 - Math.cos(p * Math.PI * 1.6) * Math.exp(-p * 4.2); }
  function glow(ctx, x, y, r, c, a) {
    var g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')');
    g.addColorStop(.55, 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + (a * 0.35) + ')');
    g.addColorStop(1, 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }

  function initParts() {
    if (PARTS) return PARTS;
    PARTS = [];
    for (var i = 0; i < 22; i++) {
      PARTS.push({ x: ((i * 137.5) % 400) - 20, y: ((i * 89.7) % 370) - 20, r: 0.9 + (i % 4) * 0.55, sp: 2 + (i % 5), ph: i * 0.7 });
    }
    return PARTS;
  }
  function particles(ctx, t, a, big) {
    var P = initParts();
    for (var i = 0; i < P.length; i++) {
      var p = P[i];
      var y = ((p.y + t * p.sp) % (H + 40)) - 20;
      var x = p.x + Math.sin(t * 0.6 + p.ph) * 6;
      ctx.globalAlpha = a;
      ctx.beginPath(); ctx.arc(x, y, big ? p.r * 2.6 : p.r, 0, Math.PI * 2);
      ctx.fillStyle = big ? 'rgba(255,255,255,.75)' : 'rgba(12,58,45,.55)';
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  Scene.prototype.paint = function () {
    var ctx = this.ctx, sc = this.sc;
    if (!ctx) return;
    var st = this.state();
    var dt = this.dt || 1 / 60, k = this.k;

    /* الكاميرا */
    var tgt = this.camTarget(st), c = this.cam;
    if (this.video || this.reduced) { c.x = tgt.x; c.y = tgt.y; c.z = tgt.z; }
    else {
      var kk = 1 - Math.exp(-dt * 4.4);
      c.x += (tgt.x - c.x) * kk; c.y += (tgt.y - c.y) * kk; c.z += (tgt.z - c.z) * kk;
    }
    var z = c.z;
    var entry = this.reduced ? 1 : clamp(this.t / 0.5, 0, 1);
    var es = 0.94 + 0.06 * springOut(entry);

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, this.cv.width, this.cv.height);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';

    /* ---------- الخلفية: طبقة بعيدة ببارالاكس ---------- */
    var bg = ctx.createLinearGradient(0, 0, 0, this.cv.height);
    bg.addColorStop(0, '#f9f8f2'); bg.addColorStop(.5, '#eef4ef'); bg.addColorStop(1, '#dfeae3');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, this.cv.width, this.cv.height);
    /* اهتزاز كاميرا لحظة الحدث */
    var shake = 0;
    if (st.el >= 0 && !this.reduced) shake = Math.exp(-Math.pow((st.overall - 0.52) / 0.045, 2)) * 2.6;
    var camX = c.x + shake * Math.sin(this.t * 61), camY = c.y + shake * Math.cos(this.t * 47);

    /* طبقة ١ (بعيدة): بقع ضوء + حبيبات بطيئة */
    var d1 = 0.22, s1 = 1 + (z - 1) * 0.18;
    var px = (camX - W / 2) * d1, py = (camY - H / 2) * d1;
    ctx.setTransform(k * s1, 0, 0, k * s1, -px * k * s1, -py * k * s1);
    glow(ctx, 86, 74, 190, [200, 165, 60], .14);
    glow(ctx, 300, 262, 200, [31, 95, 168], .11);
    particles(ctx, this.t * 0.5, 0.09, false);

    /* طبقة ٢ (متوسطة): شبكة نقط + حبيبات أسرع */
    var d2 = 0.5, s2 = 1 + (z - 1) * 0.5;
    var px2 = (camX - W / 2) * d2, py2 = (camY - H / 2) * d2;
    ctx.setTransform(k * s2, 0, 0, k * s2, -px2 * k * s2, -py2 * k * s2);
    ctx.fillStyle = 'rgba(12,58,45,.055)';
    for (var gx = -40; gx < W + 40; gx += 40) {
      for (var gy = -40; gy < H + 40; gy += 40) { ctx.fillRect(gx, gy, 1.6, 1.6); }
    }
    particles(ctx, this.t, 0.14, false);

    /* ---------- عالم المشهد مع الكاميرا ---------- */
    var base = k * z * es;
    ctx.setTransform(base, 0, 0, base, k * (W / 2) - base * camX, k * (H / 2) - base * camY);

    var liq = mix(sc.solutionFrom, sc.solutionTo, ease(st.overall));

    /* ظل الكأس على الأرض */
    var sh = ctx.createRadialGradient(180, 312, 10, 180, 312, 150);
    sh.addColorStop(0, 'rgba(12,58,45,.20)'); sh.addColorStop(1, 'rgba(12,58,45,0)');
    ctx.fillStyle = sh; ctx.beginPath(); ctx.ellipse(180, 312, 152, 20, 0, 0, Math.PI * 2); ctx.fill();

    /* الكأس */
    roundRect(ctx, BK.x0, BK.yTop, BK.x1 - BK.x0, BK.yBot - BK.yTop, BK.r);
    ctx.fillStyle = 'rgba(255,255,255,.72)'; ctx.fill();
    ctx.strokeStyle = 'rgba(12,58,45,.34)'; ctx.lineWidth = 2; ctx.stroke();

    /* المحلول */
    var ly = BK.yLiq, lh = BK.yBot - 3 - ly;
    roundRect(ctx, BK.x0 + 3, ly, BK.x1 - BK.x0 - 6, lh, BK.r - 4);
    var lg = ctx.createLinearGradient(0, ly, 0, BK.yBot);
    lg.addColorStop(0, rgb(mix(liq, [255, 255, 255], .18)));
    lg.addColorStop(1, rgb(mix(liq, [0, 0, 0], .10)));
    ctx.fillStyle = lg; ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.22)';
    ctx.fillRect(BK.x0 + 3, ly, BK.x1 - BK.x0 - 6, 10);
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(BK.x0 + 6, ly + 1); ctx.lineTo(BK.x1 - 6, ly + 1); ctx.stroke();

    /* الساق: تدرّج معدني + بريق + تآكل + نحاس مترسب */
    var rw = (ROD.x1 - ROD.x0) * (1 - 0.16 * st.overall), rcx = (ROD.x0 + ROD.x1) / 2;
    var rg = ctx.createLinearGradient(rcx - rw / 2, 0, rcx + rw / 2, 0);
    rg.addColorStop(0, '#e3eae5'); rg.addColorStop(.38, '#aab7b0'); rg.addColorStop(.62, '#8f9d96'); rg.addColorStop(1, '#cfd8d3');
    roundRect(ctx, rcx - rw / 2, ROD.yTop, rw, ROD.yBot - ROD.yTop, 5);
    ctx.fillStyle = rg; ctx.fill();
    ctx.strokeStyle = 'rgba(12,58,45,.26)'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.5)';
    ctx.fillRect(rcx - rw / 2 + 3, ROD.yTop + 6, 2.4, ROD.yBot - ROD.yTop - 14);
    for (var d = 0; d < st.deposits; d++) {
      var dp = DEPOSIT[d % DEPOSIT.length];
      glow(ctx, dp.x + 1, dp.y, 15, [180, 69, 47], .22);
      ctx.beginPath(); ctx.arc(dp.x + 1, dp.y, 7, 0, Math.PI * 2);
      ctx.fillStyle = sc.depositColor; ctx.fill();
      ctx.beginPath(); ctx.arc(dp.x - 1.5, dp.y - 2, 2.4, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fill();
    }

    /* عنقود النحاس المترسب (بيكبر مع التفاعل) */
    if (st.deposits > 0) {
      var cg = springOut(clamp((st.overall - 0.6) / 0.3, 0, 1));
      ctx.globalAlpha = cg * 0.95;
      for (var cq = 0; cq < 11; cq++) {
        var ca = cq * 2.1, cr = 2.2 + (cq % 3) * 1.8;
        var cx2 = 147 + Math.cos(ca) * (5 + (cq % 4) * 1.9);
        var cy2 = 213 + Math.sin(ca) * (8 + (cq % 3) * 2.6);
        ctx.beginPath(); ctx.arc(cx2, cy2, cr, 0, Math.PI * 2);
        ctx.fillStyle = (cq % 2) ? 'rgba(154,85,48,.95)' : 'rgba(180,69,47,.95)';
        ctx.fill();
        ctx.beginPath(); ctx.arc(cx2 - cr * 0.3, cy2 - cr * 0.32, cr * 0.3, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,214,170,.5)'; ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    if (st.overall > 0.05) {
      ctx.strokeStyle = 'rgba(12,58,45,.2)'; ctx.lineWidth = 1;
      for (var n2 = 0; n2 < 4; n2++) {
        var yy = 170 + n2 * 16;
        ctx.beginPath(); ctx.moveTo(rcx + rw / 2 - 1, yy); ctx.lineTo(rcx + rw / 2 - 6 - 4 * st.overall, yy + 4); ctx.stroke();
      }
    }

    /* شبيكة ذرات المعدن على السطح — بتبان لما الكاميرا تبعد */
    var latA = clamp((1.95 - z) / 0.45, 0, 1);
    if (latA > 0.02) {
      ctx.globalAlpha = latA * 0.92;
      for (var lx = 0; lx < 4; lx++) {
        for (var lyy = 0; lyy < 15; lyy++) {
          var ax2 = rcx - rw / 2 + 4 + lx * (rw - 8) / 3;
          var ay2 = ROD.yTop + 8 + lyy * 11.5;
          if (ay2 > ROD.yBot - 6) continue;
          ctx.beginPath(); ctx.arc(ax2, ay2, 2.5, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(116,134,124,.92)'; ctx.fill();
          ctx.beginPath(); ctx.arc(ax2 - 0.8, ay2 - 0.9, 0.9, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    }

    /* ---------- الأيونات / الذرات: مورفينج متصل ---------- */
    st.ions.forEach(function (io) {
      if (io.v >= 0.999) return;
      var m = io.m, col = mix([31, 95, 168], [180, 69, 47], m);
      var r = lerp(10, 6.6, m);
      glow(ctx, io.x, io.y, r * 3.6, [col[0] | 0, col[1] | 0, col[2] | 0], .30);
      if (m > 0.5 && io.v > 0.01) {
        ctx.save(); ctx.setLineDash([2, 4]); ctx.strokeStyle = 'rgba(180,69,47,.4)'; ctx.lineWidth = 1.3;
        ctx.beginPath(); ctx.moveTo(io.ox, io.oy); ctx.lineTo(io.x, io.y); ctx.stroke(); ctx.restore();
      }
      ctx.beginPath(); ctx.arc(io.x, io.y, r, 0, Math.PI * 2);
      ctx.fillStyle = rgb(col); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.beginPath(); ctx.arc(io.x - r * .3, io.y - r * .34, r * .3, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fill();
      if (m < 0.6) ltr(ctx, sc.ionSym, io.x, io.y + 2.5, '700 8.5px "Segoe UI",Arial,sans-serif', '#fff');
      if (m > 0.3) {
        ctx.globalAlpha = (m - 0.3) / 0.7;
        ltr(ctx, sc.atomSym, io.x, io.y - 12, '700 9px "Segoe UI",Arial,sans-serif', 'rgba(150,55,38,.95)');
        ctx.globalAlpha = 1;
      }
    });


    /* تفاصيل الذرة في اللقطة القريبة: نواة + إلكترونين على المدار */
    var detA = clamp((z - 1.8) / 0.45, 0, 1);
    if (detA > 0.02 && st.zinc) {
      var zz = st.zinc;
      ctx.globalAlpha = detA;
      ctx.save();
      ctx.translate(zz.x, zz.y);
      ctx.rotate(-0.5 + 0.35 * Math.sin(this.t * 0.7));
      ctx.strokeStyle = 'rgba(200,165,60,.85)'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(0, 0, 26, 10, 0, 0, Math.PI * 2); ctx.stroke();
      for (var q2 = 0; q2 < 2; q2++) {
        var ang = this.t * 1.6 + q2 * Math.PI;
        var exx = Math.cos(ang) * 26, eyy = Math.sin(ang) * 10;
        glow(ctx, exx, eyy, 9, [232, 191, 69], .5);
        ctx.beginPath(); ctx.arc(exx, eyy, 3.3, 0, Math.PI * 2);
        ctx.fillStyle = '#efc94f'; ctx.fill();
      }
      ctx.restore();
      glow(ctx, zz.x, zz.y, 17, [95, 111, 102], .32);
      ctx.beginPath(); ctx.arc(zz.x, zz.y, 7.4, 0, Math.PI * 2);
      ctx.fillStyle = '#5d6f66'; ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 1.2; ctx.stroke();
      for (var q3 = 0; q3 < 3; q3++) {
        var a3 = this.t * 2.2 + q3 * 2.09;
        ctx.beginPath(); ctx.arc(zz.x + Math.cos(a3) * 3.1, zz.y + Math.sin(a3) * 3.1, 1.5, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    /* ذرة الخارصين → أيون */
    if (st.zinc) {
      var zi = st.zinc, zc2 = mix([203, 213, 207], [160, 175, 167], zi.m);
      var zr = lerp(9, 7.5, zi.m);
      ctx.globalAlpha = (1 - 0.55 * zi.w) * (1 - detA);
      glow(ctx, zi.x, zi.y, zr * 3, [120, 140, 130], .22);
      ctx.beginPath(); ctx.arc(zi.x, zi.y, zr, 0, Math.PI * 2);
      ctx.fillStyle = rgb(zc2); ctx.fill();
      ctx.strokeStyle = '#0c3a2d'; ctx.lineWidth = 1.5; ctx.stroke();
      if (zi.m < 0.55) ltr(ctx, sc.metalSym, zi.x, zi.y + 2.5, '700 8.5px "Segoe UI",Arial,sans-serif', '#0c3a2d');
      if (zi.m > 0.3) {
        ctx.globalAlpha = (1 - 0.55 * zi.w) * (zi.m - 0.3) / 0.7;
        ltr(ctx, sc.metalIon, zi.x, zi.y + 2.5, '700 8px "Segoe UI",Arial,sans-serif', '#0c3a2d');
      }
      ctx.globalAlpha = 1;
    }

    /* أيونات الخارصين المتناثرة في المحلول */
    if (st.znIons && st.znIons.length) {
      st.znIons.forEach(function (zz) {
        if (!zz.a) return;
        ctx.globalAlpha = zz.a * 0.95;
        glow(ctx, zz.x, zz.y, 20, [120, 140, 130], .18);
        ctx.beginPath(); ctx.arc(zz.x, zz.y, 7.2, 0, Math.PI * 2);
        ctx.fillStyle = '#aab9af'; ctx.fill();
        ctx.strokeStyle = 'rgba(12,58,45,.55)'; ctx.lineWidth = 1.2; ctx.stroke();
        ltr(ctx, sc.metalIon, zz.x, zz.y + 2.4, '700 7.5px "Segoe UI",Arial,sans-serif', '#0c3a2d');
        ctx.globalAlpha = 1;
      });
    }

    /* المسارات + الإلكترونات (مع ذيل حركة وتوهّج) */
    var foc = this.focus && (this.t - this.focusAt) < 4;
    st.electrons.forEach(function (e) {
      dashedPath(ctx, e.a, e.c, e.b, foc);
      for (var q = 1; q <= 3; q++) {
        var tq = clamp(e.q - q * 0.055, 0, 1);
        var tp = quad(e.a, e.c, e.b, tq);
        ctx.globalAlpha = 0.22 * (1 - q / 4);
        ctx.beginPath(); ctx.arc(tp.x, tp.y, 4.4 - q * 0.7, 0, Math.PI * 2);
        ctx.fillStyle = '#e8bf45'; ctx.fill();
        ctx.globalAlpha = 1;
      }
      glow(ctx, e.x, e.y, 26, [232, 191, 69], .55);
      ctx.beginPath(); ctx.arc(e.x, e.y, 6.4, 0, Math.PI * 2);
      var eg = ctx.createRadialGradient(e.x - 2, e.y - 2.4, 0.6, e.x, e.y, 6.4);
      eg.addColorStop(0, '#fff3c4'); eg.addColorStop(.5, '#efc94f'); eg.addColorStop(1, '#c99b1f');
      ctx.fillStyle = eg; ctx.fill();
      ctx.strokeStyle = 'rgba(110,80,10,.7)'; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.arc(e.x, e.y, 6.4, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#4a3403'; ctx.lineWidth = 1.9;
      ctx.beginPath(); ctx.moveTo(e.x - 2.6, e.y); ctx.lineTo(e.x + 2.6, e.y); ctx.stroke();
    });
    if (foc && st.electrons.length) {
      var e0 = st.electrons[0], pr = clamp((this.t - this.focusAt) / 0.45, 0, 1);
      ctx.beginPath(); ctx.arc(e0.x, e0.y, 11 + 9 * springOut(pr), 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(200,165,60,' + (0.9 - 0.5 * pr) + ')'; ctx.lineWidth = 2.2;
      ctx.setLineDash([4, 4]); ctx.stroke(); ctx.setLineDash([]);
    }

    /* الفقاعات */
    st.bubbles.forEach(function (b) {
      ctx.globalAlpha = Math.max(0, Math.min(1, b.a));
      glow(ctx, b.x, b.y, b.r * 2.4, [236, 246, 255], .5);
      ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(236,246,255,.9)'; ctx.fill();
      ctx.strokeStyle = 'rgba(31,95,168,.42)'; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.beginPath(); ctx.arc(b.x - b.r * .3, b.y - b.r * .3, Math.max(1, b.r * .28), 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,.95)'; ctx.fill();
      ctx.globalAlpha = 1;
    });

    /* ---------- اللافتات في مساحة الشاشة (بتفضل مقروءة مع الزوم) ---------- */
    var proj = function (p) {
      return { x: (p.x - camX) * z * es + W / 2, y: (p.y - camY) * z * es + H / 2 };
    };
    ctx.setTransform(k, 0, 0, k, 0, 0);
    var live = st.electrons.length > 0;
    var aOx = proj({ x: SITE.x - 2, y: SITE.y - 12 });
    var iAnchor = st.ions[0] ? { x: st.ions[0].x, y: st.ions[0].y } : ION_SPOTS[0];
    var aRed = proj({ x: iAnchor.x + 2, y: iAnchor.y - 14 });
    var onScr = function (p) { return p.x > -6 && p.x < W + 6 && p.y > -6 && p.y < H + 6; };
    if (onScr(aOx)) { leader(ctx, { x: 128, y: 76 }, aOx, live); dot(ctx, aOx.x, aOx.y, live ? '#c8a53c' : 'rgba(140,47,34,.85)'); }
    if (onScr(aRed)) { leader(ctx, { x: 284, y: 76 }, aRed, live); dot(ctx, aRed.x, aRed.y, live ? '#c8a53c' : 'rgba(31,95,168,.85)'); }
    var chipA = z <= 1.2 ? 1 : clamp((1.75 - z) / 0.55, 0.55, 1);
    ctx.globalAlpha = chipA;
    chip(ctx, 128, 58, 'أكسدة', 'فقد إلكترونات', '#8c2f22');
    chip(ctx, 284, 58, 'اختزال', 'اكتساب إلكترونات', '#1f5fa8');
    ctx.globalAlpha = 1;


    /* وميض لحظة الاختزال + طبقة حبيبات قريبة */
    var proj2 = proj;
    if (st.el >= 0 && !this.reduced) {
      var fl = Math.exp(-Math.pow((st.overall - 0.53) / 0.032, 2));
      if (fl > 0.02) {
        var ioF = st.ions[0] || ION_SPOTS[0], fp = proj2(ioF);
        glow(ctx, fp.x, fp.y, 130, [255, 246, 214], 0.75 * fl);
      }
    }
    var d3 = 1.4, s3 = 1 + (z - 1) * 1.4;
    ctx.setTransform(k * s3, 0, 0, k * s3, -(camX - W / 2) * d3 * k * s3, -(camY - H / 2) * d3 * k * s3);
    particles(ctx, this.t * 1.6, 0.05, true);
    ctx.setTransform(k, 0, 0, k, 0, 0);

    /* اسم المعدن فوق الساق */
    var aRod = proj({ x: 74, y: 84 });
    aRod.y = clamp(aRod.y, 16, H - 30); aRod.x = clamp(aRod.x, 24, W - 24);
    ctx.direction = 'rtl'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '700 10.5px "Segoe UI",Tahoma,"Noto Naskh Arabic",sans-serif';
    ctx.globalAlpha = clamp((1.45 - z) / 0.25, 0, 1);
    ctx.lineWidth = 3.4; ctx.strokeStyle = 'rgba(255,255,255,.95)';
    ctx.strokeText(sc.metalAr, aRod.x, aRod.y);
    ctx.fillStyle = 'rgba(12,58,45,.9)'; ctx.fillText(sc.metalAr, aRod.x, aRod.y);
    ctx.globalAlpha = 1;

    /* ---------- فينييت خفيف ---------- */
    var vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.95);
    vg.addColorStop(0, 'rgba(12,58,45,0)'); vg.addColorStop(1, 'rgba(12,58,45,.11)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);

    /* حالة لون المحلول (تحت الكادر، بعيد عن الساق) — مش في نسخة الفيديو */
    if (!this.video) {
      var solTxt = sc.solutionName;
      if (sc.product !== 'gas') {
        if (st.overall >= 0.78) solTxt = 'محلول عديم اللون';
        else if (st.overall >= 0.45) solTxt = 'لون المحلول بيخف';
      }
      ctx.font = '700 11.5px "Segoe UI",Tahoma,"Noto Naskh Arabic",sans-serif';
      ctx.textAlign = 'center';
      var sw = ctx.measureText(solTxt).width + 22;
      var py = (H > 400) ? H - 96 : H - 34;
      roundRect(ctx, W / 2 - sw / 2, py, sw, 22, 11);
      ctx.fillStyle = 'rgba(252,251,247,.96)'; ctx.fill();
      ctx.strokeStyle = 'rgba(12,58,45,.10)'; ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = 'rgba(12,58,45,.85)'; ctx.fillText(solTxt, W / 2, py + 11);
    }


    /* ---------- انتقال سينمائي بين المشهدين ---------- */
    if (this.snap && this.transT < 1) {
      var p = ease(this.transT);
      ctx.globalAlpha = 1 - p;
      var s2 = 1 + 0.06 * p;
      ctx.drawImage(this.snap, W / 2 - (W / 2) * s2, H / 2 - (H / 2) * s2, W * s2, H * s2);
      ctx.globalAlpha = 1;
    }

    /* ---------- العدّادات: بتلف وبعدين تستقر ---------- */
    if (this.n1) {
      var lv = st.lost;
      if (lv !== this.lastLost) { this.roll1 = (lv === this.lastLost + 1) ? { to: lv, t: 0 } : null; this.lastLost = lv; }
      var t1 = this.roll1, live1 = this.playing && !this.video && !this.reduced && !document.hidden;
      if (t1 && t1.t < 0.26 && live1) {
        t1.t += dt;
        this.n1.textContent = arNum(Math.floor((t1.t * 47) % 10));
        this.setTf(this.n1, 1 + 0.28 * (1 - t1.t / 0.26));
      } else {
        this.n1.textContent = arNum(lv);
        this.setTf(this.n1, 1);
      }
    }
    if (this.n2) {
      var gv = st.gained;
      if (gv !== this.lastGain) { this.roll2 = (gv === this.lastGain + 1) ? { to: gv, t: 0 } : null; this.lastGain = gv; }
      var t2 = this.roll2, live2 = this.playing && !this.video && !this.reduced && !document.hidden;
      if (t2 && t2.t < 0.26 && live2) {
        t2.t += dt;
        this.n2.textContent = arNum(Math.floor((t2.t * 53 + 3) % 10));
        this.setTf(this.n2, 1 + 0.28 * (1 - t2.t / 0.26));
      } else {
        this.n2.textContent = arNum(gv);
        this.setTf(this.n2, 1);
      }
    }

    /* كابشن الفيديو: سطر واحد كبير بيتغيّر مع كل جملة */
    if (this.bigcap && this.beats && this.beats.length) {
      var btxt = '';
      for (var bi = 0; bi < this.beats.length; bi++) {
        if (this.t >= this.beats[bi].t0 && this.t < this.beats[bi].t1) { btxt = this.beats[bi].text; break; }
      }
      if (btxt && btxt !== this.lastBig) { this.bigcap.textContent = btxt; this.lastBig = btxt; }
    }

    /* النص تحت المشهد */
    if (this.cap) {
      var fm = function (x) { return '<span class="an-redox-inl">' + x + '</span>'; };
      var txt;
      if (st.el < 0) txt = sc.solutionName + ': ' + fm(sc.ionSym) + ' حرة في المحلول، وساق ' + sc.metalAr + ' مغموسة.';
      else if (st.done) txt = 'خلص التفاعل: ' + arNum(st.lost) + ' = ' + arNum(st.gained) + '. الإلكترونين اللي فقدهم ' + sc.metalAr + ' هما نفس الإلكترونين اللي اكتسبهم ' + sc.atomOne + '، والعدد مطابق للمعادلة بالظبط. اللي اتأكسد هو اللي فقد، واللي اتختزل هو اللي اكتسب.';
      else if (live) txt = (st.lost <= 1)
        ? 'إلكترون واحد خرج من ذرة ' + sc.metalAr + ' وماشي في مسار واضح لحد ' + fm(sc.ionSym) + '.'
        : 'الإلكترونين خارجين من ذرة ' + sc.metalAr + ' في مسار واضح لحد ' + fm(sc.ionSym) + '.';
      else if (st.zinc && st.zinc.m < 1) txt = 'ذرة ' + sc.metalAr + ' على سطح الساق بتحاول تفقد إلكترونين.';
      else txt = fm(sc.ionSym) + ' أخد الإلكترونين واتحول لـ' + fm(sc.atomSym) + (sc.product === 'gas' ? '، وبيطلع فقاعات.' : '، وبيترسب على الساق.');
      if (txt !== this.lastCap) { this.cap.innerHTML = txt; this.lastCap = txt; }
    }
  };

  /* ------------------------------ رسم مساعد ------------------------------ */
  function roundRect(ctx, x, y, w, hh, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + hh - r); ctx.quadraticCurveTo(x + w, y + hh, x + w - r, y + hh);
    ctx.lineTo(x + r, y + hh); ctx.quadraticCurveTo(x, y + hh, x, y + hh - r);
    ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }
  function ltr(ctx, txt, x, y, font, color) {
    ctx.save();
    ctx.direction = 'ltr'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = font; ctx.fillStyle = color; ctx.fillText(txt, x, y);
    ctx.restore();
  }
  function dashedPath(ctx, a, c, b, strong) {
    ctx.save();
    ctx.setLineDash([5, 5]);
    ctx.strokeStyle = strong ? 'rgba(200,165,60,.95)' : 'rgba(200,165,60,.5)';
    ctx.lineWidth = strong ? 2.4 : 1.6;
    ctx.beginPath(); ctx.moveTo(a.x, a.y);
    ctx.quadraticCurveTo(c.x, c.y, b.x, b.y);
    ctx.stroke();
    ctx.restore();
  }
  function leader(ctx, from, to, live) {
    ctx.save();
    ctx.setLineDash([3, 4]);
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = live ? 'rgba(200,165,60,.85)' : 'rgba(12,58,45,.3)';
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.quadraticCurveTo((from.x + to.x) / 2 + 6, (from.y + to.y) / 2, to.x, to.y);
    ctx.stroke();
    ctx.restore();
  }
  function dot(ctx, x, y, color) {
    ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2);
    ctx.fillStyle = color; ctx.fill();
  }
  function chip(ctx, cx, cy, l1, l2, fg) {
    ctx.save();
    var f1 = '800 12px "Segoe UI",Tahoma,"Noto Naskh Arabic",sans-serif';
    var f2 = '700 9.5px "Segoe UI",Tahoma,"Noto Naskh Arabic",sans-serif';
    ctx.font = f1; var w1 = ctx.measureText(l1).width;
    ctx.font = f2; var w2 = ctx.measureText(l2).width;
    var w = Math.max(w1, w2) + 20, hh = 33;
    roundRect(ctx, cx - w / 2, cy - hh / 2, w, hh, 9);
    ctx.fillStyle = 'rgba(255,255,255,.95)'; ctx.fill();
    ctx.strokeStyle = fg; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.direction = 'rtl'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = f1; ctx.fillStyle = fg; ctx.fillText(l1, cx, cy - 6);
    ctx.font = f2; ctx.fillStyle = 'rgba(30,40,36,.7)'; ctx.fillText(l2, cx, cy + 8);
    ctx.restore();
  }

  /* ------------------------------ التركيب ------------------------------ */
  function mount(root, opts) {
    if (!root) return null;
    styleOnce();
    opts = opts || {};
    var api = { scene: 0, instances: [], seek: null, play: null, pause: null };

    function build(idx) {
      api.instances.forEach(function (s) {
        s.playing = false;
        if (s.raf) { cancelAnimationFrame(s.raf); s.raf = 0; }
        if (s.ro) s.ro.disconnect();
        if (s.io) s.io.disconnect();
        if (s.onVis) document.removeEventListener('visibilitychange', s.onVis);
        if (s.onFs) { document.removeEventListener('azhar:fullscreen', s.onFs); if (s.root) s.root.removeEventListener('azhar:fullscreen', s.onFs); }
        if (s.onWinResize) window.removeEventListener('resize', s.onWinResize);
        if (s.audio) { try { s.audio.pause(); s.audio.src = ''; } catch (e) {} s.audio = null; }
        if (s.audioUnlock) { document.removeEventListener('pointerdown', s.audioUnlock); document.removeEventListener('keydown', s.audioUnlock); s.audioUnlock = null; }
      });
      var prevCv = api.current && api.current.cv, snap = null;
      if (prevCv && prevCv.width && !opts.video) {
        snap = document.createElement('canvas');
        snap.width = prevCv.width; snap.height = prevCv.height;
        snap.getContext('2d').drawImage(prevCv, 0, 0);
      }
      api.scene = idx;
      var s = new Scene(root, SCENES[idx], opts);
      if (snap) { s.snap = snap; s.transT = 0; }
      s.onScene = function (k) { build(k); };
      s.build();
      if (s.tabs) {
        s.tabs.forEach(function (b, i) { b.setAttribute('aria-selected', i === idx ? 'true' : 'false'); });
      }
      api.instances = [s];
      api.current = s;
      api.seek = function (t) { s.seek(t); };
      api.play = function () { s.playing = true; s.sync(); };
      api.pause = function () { s.playing = false; s.sync(); };
      api.setScene = build;
      api.state = function () { return s.state(); };
      api.stats = function () {
        var q = s.perf;
        return {
          frames: q.n, dpr: window.devicePixelRatio || 1,
          avgFrameMs: q.n ? +(q.sum / q.n).toFixed(2) : 0,
          avgPaintMs: q.n ? +(q.psum / q.n).toFixed(2) : 0,
          maxFrameMs: +q.max.toFixed(2), maxPaintMs: +q.pmax.toFixed(2),
          canvas: s.cv.width + 'x' + s.cv.height
        };
      };
      api.resetStats = function () { s.perf = { n: 0, sum: 0, max: 0, psum: 0, pmax: 0 }; };
      /* ------- الصوت من بره ------- */
      api.playAudio = function () {
        var q = api.current;
        if (!q || !q.audio) return false;
        q.audioHold = false;
        q.audioSync(true);
        return true;
      };
      api.pauseAudio = function () {
        var q = api.current;
        if (!q || !q.audio) return false;
        q.audioHold = true;
        try { q.audio.pause(); } catch (e) {}
        return true;
      };
      api.setAudio = function (cfg) {
        opts.audio = cfg;
        var q = api.current;
        if (!q) return false;
        if (q.audio) { try { q.audio.pause(); q.audio.src = ''; } catch (e) {} q.audio = null; }
        q.audioBeat = -1;
        q.initAudio();
        q.applyAudioTimeline();
        q.sync();
        return !!q.audio;
      };
      api.audioState = function () {
        var q = api.current;
        if (!q || !q.audio) return null;
        return {
          playing: !q.audio.paused,
          time: +(q.audio.currentTime || 0).toFixed(2),
          src: q.audio.currentSrc || q.audio.src || '',
          scene: (q.sc && q.sc.id) || ''
        };
      };
      if (opts.video) { s.playing = false; s.paint(); }
      return s;
    }
    build(0);
    return api;
  }

  NS.labs['redox-anim'] = {
    id: 'redox-anim',
    title: 'الأكسدة والاختزال',
    unit: 'الوحدة الأولى — التفاعلات الكيميائية وآثارها البيئية',
    mount: mount,
    /* خريطة الصوت الجاهزة: redox.audioMap('assets/audio/redox/') */
    audioMap: audioMap,
    audioDuration: function (sceneId) {
      var b = beatsFor(sceneId, '');
      return b.length ? b[b.length - 1].t1 : 0;
    }
  };

  function auto() {
    var nodes = document.querySelectorAll('[data-science-lab="redox-anim"]');
    for (var i = 0; i < nodes.length; i++) mount(nodes[i]);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto);
  else auto();
})();
