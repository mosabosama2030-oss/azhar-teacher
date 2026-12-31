/* =====================================================================
   معمل الانحلال الكيميائي — وحدة التفاعلات الكيميائية
   ملف مستقل: لا يعتمد على أي مكتبة خارجية، ولا يلمس أي ملف من ملفات المحرك.
   الاستخدام عند الدمج:
     <script src="lab-decomposition.js"></script>
     <div data-science-lab="lab-decomposition"></div>
   أو بالنداء المباشر:  AzharScience.mount(el, 'lab-decomposition')

   المصدر: كتاب العلوم «اكتشف وتعلم» — الصف الثالث الإعدادي — الترم الأول 2026/2027
   (منهج الأزهر). كل تفاعل هنا من الدرس الأول، ومعه رقم الصفحة المطبوعة.
   الشكل الحقيقي لكل تفاعل (اللون، الغاز، اختبار الشظية، تعكّر ماء الجير،
   تغيّر لون كلوريد الفضة بالضوء) مأخوذ من مصادر كيميائية موثّقة، ومكتوب
   رابط كل مصدر جوه الكارت نفسه، ومجموعها في التقرير المرفق.
   ===================================================================== */
(function () {
  'use strict';
  var NS = (window.AzharScience = window.AzharScience || { labs: {}, widgets: {} });

  function h(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }

  /* --------------------------- بيانات الانحلال ---------------------------
     لا يوجد هنا إلا ما ورد في الكتاب:
       ص٤  2HgO → 2Hg + O₂          انحلال حراري
       ص٥  CaCO₃ → CaO + CO₂        انحلال حراري
       ص١١ ملاحظة الكتاب على راسب كلوريد الفضة: يتحول للبنفسجي بالضوء (انحلال ضوئي)
     أرقام الصفحات دي مقروءة من نسخة الكتاب الرسمية (109 صفحة، 2026/2027)،
     مش من تقدير.
     الانحلال الكهربي ليس في وحدة الكتاب دي (تحليل الماء بالكهرباء في الصف الثاني
     الإعدادي)، فمافيش له تفاعل هنا.
     ---------------------------------------------------------------------- */
  var DECOMP = [
    {
      id: 'hgo', scene: 'hgo',
      name: 'انحلال أكسيد الزئبق الأحمر بالحرارة',
      short: 'أكسيد الزئبق',
      eq: '2HgO → 2Hg + O₂',
      kind: 'انحلال حراري',
      page: 'ص٤',
      color: '#b3401f',
      steps: [
        { at: 0, label: 'نُسخّن' },
        { at: 1.4, label: 'يسود المسحوق' },
        { at: 3.4, label: 'أكسجين + شظية' },
        { at: 6.2, label: 'زئبق فضي' }
      ],
      obs: [
        'الكتاب بيقول: «انحلال أكسيد الزئبق الأحمر (HgO) بالتسخين إلى زئبق فضي اللون (Hg) وغاز الأكسجين (O₂)». المسحوق أحمر (وفي الصور الحقيقية برتقالي محمر) وبيسودّ مع التسخين القوي.',
        'بيتصاعد غاز أكسجين، والشظية المتوهجة (اللي فيها جمرة من غير لهب) بتشتعل من جديد جوه الغاز.',
        'بيتكوّن زئبق فضي لامع في صورة قطرات صغيرة على الجزء البارد من الأنبوبة، وبيتجمّع تحت بعد ما تبرد.'
      ],
      why: 'مركب واحد (أكسيد الزئبق) طاقته الحرارية كسرت روابطه، فطلع منه عنصرين: زئبق وأكسجين. تفكيك مركب واحد بالحرارة = انحلال حراري، وعكسه اتحاد الزئبق بالأكسجين.',
      safety: 'الزئبق وأكسيده شديدا السمية، والتجربة ممنوعة في معامل المدارس. الرسم هنا للمشاهدة فقط، وماينفعش تتكرر في البيت.',
      sources: [
        { t: 'الكتاب الرسمي (وزارة التربية والتعليم 2026/2027) ص٤ — «أمثلة: انحلال أكسيد الزئبق الأحمر بالتسخين إلى زئبق فضي اللون وغاز الأكسجين»، وشكل (٨) أنبوبة مسخنة بلهب بنزن', u: 'https://drive.google.com/file/d/1mw6ihmJG-9VlVvMD_zwujDg2iZ2menBV/view' },
        { t: 'شرح الدرس الأول (منهج 2026/2027)', u: 'https://madrsah.com/prep-3-science-term-1/unit-1/lesson-1-types-of-chemical-reactions/' },
        { t: 'وصف المشاهدة: المسحوق الأحمر بيسودّ، أكسجين بيعيد إشعال الشظية، قطرات زئبق لامعة على الزجاج البارد (من ٥٠٠°س)', u: 'https://chemiverse.io.vn/reactions/hgo-decomp' },
        { t: 'صور التجربة خطوة بخطوة: مسحوق برتقالي، تسخين، اختبار الشظية، زئبق بيتجمّع في الجزء البارد (يتحلل فوق ٤٠٠°س)', u: 'https://home.alb42.de/versuche/english/v21-3.html' },
        { t: 'وصف معملي: مسحوق أصفر برتقالي بيسودّ بالحرارة، الغاز بيشعل شظية متوهجة، وبعد التبريد يتجمّع سائل رمادي تحت', u: 'https://kvcv.be/chemieplatform/ec/Eigen%20videos/AV16.html' },
        { t: 'شكل الزئبق: سائل فضي لامع', u: 'https://en.wikipedia.org/wiki/Mercury_(element)' },
        { t: 'فيديو للتجربة: Decomposition Mercury (II) Oxide and Oxygen — NCSSM', u: 'https://www.youtube.com/watch?v=_Y1alDuXm6A' },
        { t: 'فيديو ٢٠٢٥: Thermal Decomposition Chemical Reaction Explained with Examples', u: 'https://www.youtube.com/watch?v=qdZw0jF3FYg' }
      ]
    },
    {
      id: 'caco3', scene: 'caco3',
      name: 'انحلال كربونات الكالسيوم بالحرارة',
      short: 'كربونات الكالسيوم',
      eq: 'CaCO₃ → CaO + CO₂',
      kind: 'انحلال حراري',
      page: 'ص٥',
      color: '#e8e4da',
      steps: [
        { at: 0, label: 'تسخين قوي' },
        { at: 1.6, label: 'يتوهج برتقالي' },
        { at: 3.2, label: 'CO₂ في ماء الجير' },
        { at: 6.4, label: 'جير حي أبيض' }
      ],
      obs: [
        'كربونات الكالسيوم (الحجر الجيري / الطباشير) صلبة بيضاء مائلة للرمادي، ولازم تسخين قوي جدًا لدقائق.',
        'أثناء التسخين القوي بتتوهج بلون برتقالي (الكتاب بيسميها "تتوهج")، وبعدها بتتفكك.',
        'الغاز المتصاعد بيعكّر ماء الجير (محلول هيدروكسيد الكالسيوم) ويخليه لَبَني، وده اختبار ثاني أكسيد الكربون.',
        'الناتج الصلب أكسيد الكالسيوم (جير حي) مسحوق أبيض، ولو ضفت عليه نقط ماء بيسخن ويتفتت.'
      ],
      why: 'الحرارة فككت المركب الواحد: كربونات الكالسيوم بقت أكسيد كالسيوم + ثاني أكسيد كربون. مركب واحد ← مادتين = انحلال حراري، وده اللي بيحصل في أفران الجير.',
      safety: 'التسخين القوي محتاج نظارة واقية وملقط، والأنبوبة بتسخن جدًا. الجير الحي بيسخن بقوة مع الماء، فمانلمسوش بالإيد.',
      sources: [
        { t: 'الكتاب الرسمي ص٥ — «انحلال كربونات الكالسيوم (CaCO₃) بالتسخين إلى أكسيد الكالسيوم (CaO) وغاز ثاني أكسيد الكربون (CO₂)»', u: 'https://drive.google.com/file/d/1mw6ihmJG-9VlVvMD_zwujDg2iZ2menBV/view' },
        { t: 'شرح الدرس الأول (منهج 2026/2027)', u: 'https://madrsah.com/prep-3-science-term-1/unit-1/lesson-1-types-of-chemical-reactions/' },
        { t: 'تجربة RSC: تسخين الطباشير (كربونات كالسيوم) بشدة ٥–١٠ دقايق، ثم اختبار الغاز', u: 'https://edu.rsc.org/experiments/thermal-decomposition-of-calcium-carbonate/704.article' },
        { t: 'BBC: «سخّن بقوة كام دقيقة لحد ما يتوهج»، وثاني أكسيد الكربون بيعكّر ماء الجير ويخليه لَبَني', u: 'https://bam.files.bbci.co.uk/bam/live/content/z47gwty/transcript' },
        { t: 'WJEC: «الحجر الجيري بيل shine برتقالي» أثناء التسخين، والغاز بيعكّر ماء الجير', u: 'https://resource.download.wjec.co.uk/vtc/2019-20/KO19-20_1-23/pdf/WJEC/WJEC-Unit1-Limestone.pdf' },
        { t: 'جامعة إنديانا: تعكّر ماء الجير من تكوّن كربونات الكالسيوم الصلبة', u: 'https://www.chem.indiana.edu/faculty-research/faculty-resources/chemistry-demos/demo/limewater-as-indicator-of-carbon-dioxide-gas/' },
        { t: 'فيديو ٢٠٢٥: اختبار ثاني أكسيد الكربون — تعكّر ماء الجير', u: 'https://www.youtube.com/watch?v=jfsmK3aAoyA' },
        { t: 'فيديو ٢٠٢٥: Quicklime — الجير الحي وماذا يحدث له', u: 'https://www.youtube.com/watch?v=El9mBPVGKdg' }
      ]
    },
    {
      id: 'agcl', scene: 'agcl',
      name: 'انحلال كلوريد الفضة بالضوء',
      short: 'كلوريد الفضة',
      eq: 'الراسب الأبيض بيتحوّل بنفسجي في الضوء (الكتاب ما بيكتبش معادلة)',
      kind: 'انحلال ضوئي',
      page: 'ص١١',
      color: '#fafafa',
      steps: [
        { at: 0, label: 'راسب أبيض' },
        { at: 1.5, label: 'ضوء قوي' },
        { at: 4.0, label: 'بنفسجي ثم رمادي' },
        { at: 8.0, label: 'مكان العملة أبيض' }
      ],
      obs: [
        'كلوريد الفضة راسب أبيض بيتكوّن من تفاعل نترات الفضة مع كلوريد الصوديوم (الكتاب ص١١).',
        'تحت الضوء القوي بيدكن لونه: بنفسجي، وبعدها رمادي غامق لأسود، لأن الفضة المعدنية بتتكوّن.',
        'لو حطيت حاجة معتمة فوقه (عملة أو ورق أسود)، المكان اللي تحتها بيفضل أبيض. وده أساس التصوير الفوتوغرافي.'
      ],
      why: 'طاقة الضوء كسرت الرابطة بين الفضة والكلور: كلوريد الفضة اتقسم لفضة معدنية (لونها غامق في صورة مسحوق ناعم) وكلور. المركب اتفكك بضوء، فهو انحلال ضوئي.',
      safety: 'نترات الفضة بتصبغ الجلد والهدوم، وكلوريد الفضة بيتفكك أسرع في الشمس المباشرة.',
      note: 'الملاحظة دي من الكتاب نفسه (ص١١، نشاط ٩): «راسب أبيض يتحول إلى اللون البنفسجي بعد فترة من تعرضه للضوء». والكتاب ما بيكتبش معادلة للانحلال الضوئي، فسبناها من غير معادلة — الوصف هو اللي في المنهج.',
      sources: [
        { t: 'الكتاب الرسمي ص١١ — «راسب أبيض يتحول إلى اللون البنفسجي بعد فترة من تعرضه للضوء» (نشاط ٩: تفاعلات الترسيب)', u: 'https://drive.google.com/file/d/1mw6ihmJG-9VlVvMD_zwujDg2iZ2menBV/view' },
        { t: 'شرح الدرس الأول (منهج 2026/2027)', u: 'https://madrsah.com/prep-3-science-term-1/unit-1/lesson-1-types-of-chemical-reactions/' },
        { t: 'RSC: راسب كلوريد الفضة الأبيض بيدكن لرمادي غامق في الضوء القوي خلال دقائق', u: 'https://edu.rsc.org/experiments/making-a-photographic-print-using-silver-chloride/454.article' },
        { t: 'ويكيبيديا: كلوريد الفضة بيتحول لفضة وكلور بالضوء أو الحرارة، والعلامة لون رمادي لأسود أو بنفسجي', u: 'https://en.wikipedia.org/wiki/Silver_chloride' },
        { t: 'وصف المشاهدة: تغيّر لون راسب كلوريد الفضة تحت الضوء', u: 'https://chemiverse.io.vn/reactions/agcl-light' },
        { t: 'فيديو تفاعلي ٢٠٢٦: كلوريد الفضة في ضوء الشمس (نصف معرّض ونصف مغطى)', u: 'https://mrchemcoach.com/cbse-lab/silver-chloride-in-sunlight' }
      ]
    }
  ];

  /* ------------------------------- الأنماط -------------------------------- */
  var CSS = [
    '.azd{--em:#0c3a2d;--em2:#15523f;--em3:#1d6b52;--gold:#c8a53c;--gold2:#efdca6;',
    '--cream:#f7f4ec;--paper:#fff;--ink:#12211b;--muted:#6c7c74;--line:#e6e1d3;--danger:#b4452f;--ok:#2f7d5d;',
    'font-family:"Segoe UI",Tahoma,"Cairo","Noto Naskh Arabic",sans-serif;color:var(--ink);direction:rtl;text-align:right;}',
    '.azd *{box-sizing:border-box;}',
    '.azd-card{background:var(--paper);border:1px solid var(--line);border-radius:20px;padding:18px;margin:0 0 16px;}',
    '.azd-h{font-size:20px;font-weight:800;margin:0 0 4px;color:var(--em);}',
    '.azd-sub{font-size:13px;color:var(--muted);margin:0 0 14px;line-height:1.75;}',
    '.azd-tabs{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 4px;}',
    '.azd-tab{flex:1 1 150px;border:1px solid var(--line);background:var(--cream);border-radius:14px;padding:9px 10px;',
    'font-family:inherit;font-size:13px;color:var(--em);cursor:pointer;text-align:right;transition:.15s;}',
    '.azd-tab b{display:block;font-size:13.5px;margin-bottom:2px;}',
    '.azd-tab small{font-size:11px;color:var(--muted);direction:ltr;display:block;}',
    '.azd-tab:hover{border-color:var(--gold);background:#fdf8e9;}',
    '.azd-tab.on{background:var(--em);border-color:var(--em);color:#fff;}',
    '.azd-tab.on small{color:#cfe6dc;}',
    '.azd-stage{margin-top:14px;background:linear-gradient(180deg,#0b2f25,#0c3a2d);border-radius:16px;overflow:hidden;',
    'position:relative;display:flex;flex-direction:column;}',
    '.azd-stage canvas{display:block;width:100%;height:250px;}',
    '.azd-cap{padding:10px 16px 12px;font-size:12.5px;color:#dff0e8;text-align:center;background:#0a2b22;',
    'border-top:1px solid rgba(255,255,255,.08);line-height:1.7;min-height:42px;}',
    '.azd-steps{display:flex;flex-wrap:wrap;gap:6px;margin:12px 0 0;}',
    '.azd-step{font-size:11.5px;padding:5px 11px;border-radius:999px;background:var(--cream);border:1px solid var(--line);',
    'color:var(--muted);transition:.2s;}',
    '.azd-step.on{background:var(--gold2);border-color:var(--gold);color:#5a4408;font-weight:800;}',
    '.azd-ctrls{display:flex;gap:8px;margin-top:12px;flex-wrap:wrap;}',
    '.azd-btn{padding:10px 18px;border:0;border-radius:12px;background:var(--em);color:#fff;font-size:13.5px;',
    'font-weight:700;cursor:pointer;font-family:inherit;}',
    '.azd-btn:hover{background:var(--em3);}',
    '.azd-btn.ghost{background:transparent;border:1px solid var(--line);color:var(--em);}',
    '.azd-type{display:inline-block;padding:5px 12px;border-radius:999px;background:var(--gold2);color:#5a4408;',
    'font-size:12px;font-weight:800;}',
    '.azd-eq{direction:ltr;font-family:"Segoe UI",Tahoma,sans-serif;font-size:19px;font-weight:800;color:var(--em);',
    'background:var(--cream);border:1px dashed var(--line);border-radius:12px;padding:12px;margin:10px 0;',
    'text-align:center;letter-spacing:.4px;}',
    '.azd-line{font-size:14px;line-height:1.95;margin:6px 0;}',
    '.azd-line b{color:var(--em3);}',
    '.azd-obs{margin:8px 0 0;padding:0 18px 0 0;font-size:13.5px;line-height:1.95;}',
    '.azd-obs li{margin:0 0 6px;}',
    '.azd-page{font-size:11px;color:var(--muted);}',
    '.azd-note{background:#fdf3ef;border:1px solid #f0d6cb;border-radius:14px;padding:12px 14px;margin-top:12px;}',
    '.azd-note .azd-h{color:var(--danger);font-size:15px;margin-bottom:4px;}',
    '.azd-note p{font-size:13px;line-height:1.85;margin:0;color:#7d3524;}',
    '.azd-book{margin-top:12px;font-size:12.5px;color:var(--muted);line-height:1.7;}',
    '.azd-book b{color:var(--em3);}',
    '.azd-src{margin-top:10px;border-top:1px dashed var(--line);padding-top:10px;}',
    '.azd-src summary{cursor:pointer;font-size:12.5px;font-weight:800;color:var(--em3);list-style:none;',
    'display:flex;align-items:center;gap:6px;padding:2px 0;}',
    '.azd-src summary::-webkit-details-marker{display:none;}',
    '.azd-src summary::before{content:"▾";font-size:11px;transition:transform .2s;}',
    '.azd-src[open] summary::before{transform:rotate(180deg);}',
    '.azd-src summary:hover{color:var(--em);}',
    '.azd-src ul{margin:8px 0 0;}',
    '.azd-src ul{margin:0;padding:0;list-style:none;}',
    '.azd-src li{margin:0 0 9px;}',
    '.azd-src .azd-st{display:block;font-size:11.5px;line-height:1.75;color:#54645c;}',
    '.azd-src a{display:block;direction:ltr;text-align:left;font-size:10.5px;color:#1d6b52;text-decoration:none;',
    'border-bottom:1px dotted #b9cfc5;word-break:break-all;overflow-wrap:anywhere;line-height:1.5;',
    'max-width:100%;}',
    '.azd-src li,.azd-src ul,.azd-src{min-width:0;max-width:100%;overflow-wrap:anywhere;}',
    '.azd-src a:hover{color:#0c3a2d;border-bottom-style:solid;}'
  ].join('');

  /* ------------------------------ أدوات رسم ------------------------------ */
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function rnd(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  function mix(c1, c2, k) {
    k = clamp(k, 0, 1);
    var a = hex2rgb(c1), b = hex2rgb(c2);
    return 'rgb(' + Math.round(a[0] + (b[0] - a[0]) * k) + ',' +
      Math.round(a[1] + (b[1] - a[1]) * k) + ',' + Math.round(a[2] + (b[2] - a[2]) * k) + ')';
  }
  function hex2rgb(c) {
    c = c.replace('#', '');
    return [parseInt(c.substr(0, 2), 16), parseInt(c.substr(2, 2), 16), parseInt(c.substr(4, 2), 16)];
  }
  function rgba(hex, a) {
    var c = hex2rgb(hex);
    return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')';
  }
  function label(ctx, txt, x, y, opt) {
    opt = opt || {};
    ctx.save();
    ctx.font = (opt.bold ? '700 ' : '600 ') + (opt.size || 12) + 'px "Segoe UI",Tahoma,sans-serif';
    var w = ctx.measureText(txt).width + 14;
    var hh = (opt.size || 12) + 10;
    var bx = opt.align === 'right' ? x - w : (opt.align === 'center' ? x - w / 2 : x);
    var lim = ctx.__W || 1e9;
    bx = Math.max(4, Math.min(bx, lim - w - 4));
    ctx.fillStyle = opt.bg || 'rgba(6,32,26,.82)';
    roundRect(ctx, bx, y - hh + 4, w, hh, 8);
    ctx.fill();
    ctx.fillStyle = opt.color || '#e8f6ee';
    ctx.textAlign = 'right';
    ctx.fillText(txt, bx + w - 7, y);
    ctx.restore();
  }
  function roundRect(ctx, x, y, w, hh, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + hh - r);
    ctx.quadraticCurveTo(x + w, y + hh, x + w - r, y + hh);
    ctx.lineTo(x + r, y + hh);
    ctx.quadraticCurveTo(x, y + hh, x, y + hh - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }
  function glowBall(ctx, x, y, r, color, alpha) {
    var g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill();
    ctx.restore();
  }

  /* =============================== المشاهد ===============================
     كل مشهد دالة رسم (ctx, W, H, t) — الرسم متوقّف على الزمن t بالثواني،
     فالسكرين شوت بيتاخد في لحظة محددة بالظبط.
     الألوان مش من الذاكرة: مأخوذة من صور حقيقية على ويكيميديا كومنز
     (أكسيد الزئبق الأحمر HgOpowder.jpg CC BY-SA 3.0، الزئبق السائل CC BY 3.0،
     كربونات الكالسيوم Public domain) ومكتوبة في التقرير بأرقامها.
     ====================================================================== */
  var SCENES = {};

  /* ألوان المواد — مستخرجة من الصور المرجعية */
  var C = {
    hgo: '#c0500a', hgoDark: '#8a3a08', hgoDeep: '#5a2a10',
    mercuryHi: '#f7f9fa', mercuryMid: '#b3b9bd', mercuryLow: '#6d7276',
    chalk: '#dad2c9', chalkShade: '#a8a098', chalkWhite: '#f2eee8',
    agcl: '#fbfbfb', agclViolet: '#a58cc0', agclGrey: '#6b666f', agclDark: '#33302f',
    glass: 'rgba(226,246,240,.5)'
  };

  /* ------------------------- خلفية ومنصة وضوء ------------------------- */
  function bg(ctx, W, H) {
    ctx.__W = W;
    var g = ctx.createRadialGradient(W * 0.42, 10, 20, W * 0.42, 10, Math.max(W, H) * 0.95);
    g.addColorStop(0, 'rgba(255,255,255,.10)');
    g.addColorStop(.45, 'rgba(255,255,255,.02)');
    g.addColorStop(1, 'rgba(0,0,0,.30)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    /* سطح المنضدة */
    var b = ctx.createLinearGradient(0, 224, 0, H);
    b.addColorStop(0, 'rgba(0,0,0,.0)');
    b.addColorStop(.35, 'rgba(0,0,0,.30)');
    b.addColorStop(1, 'rgba(0,0,0,.55)');
    ctx.fillStyle = b;
    ctx.fillRect(0, 224, W, H - 224);
    ctx.strokeStyle = 'rgba(190,235,220,.16)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(0, 234); ctx.lineTo(W, 234); ctx.stroke();
  }

  function shadow(ctx, x, y, rx, ry, a) {
    var g = ctx.createRadialGradient(x, y, 0, x, y, Math.max(rx, ry));
    g.addColorStop(0, 'rgba(0,0,0,' + a + ')');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.save();
    ctx.translate(x, y); ctx.scale(1, ry / rx);
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, rx, 0, 6.2832); ctx.fill();
    ctx.restore();
  }

  /* ------------------------------ زجاج ------------------------------ */
  function glassTube(ctx, cx, top, w, bot, r) {
    var x1 = cx - w / 2, x2 = cx + w / 2;
    ctx.save();
    /* جوه الأنبوبة */
    ctx.beginPath();
    ctx.moveTo(x1, top);
    ctx.lineTo(x1, bot - r);
    ctx.quadraticCurveTo(x1, bot, cx, bot);
    ctx.quadraticCurveTo(x2, bot, x2, bot - r);
    ctx.lineTo(x2, top);
    ctx.closePath();
    var inner = ctx.createLinearGradient(x1, 0, x2, 0);
    inner.addColorStop(0, 'rgba(220,245,240,.10)');
    inner.addColorStop(.25, 'rgba(220,245,240,.02)');
    inner.addColorStop(.75, 'rgba(220,245,240,.03)');
    inner.addColorStop(1, 'rgba(220,245,240,.13)');
    ctx.fillStyle = inner;
    ctx.fill();
    /* حافة الزجاج */
    ctx.strokeStyle = 'rgba(226,246,240,.45)';
    ctx.lineWidth = 2;
    ctx.stroke();
    /* لمعة طويلة على اليسار */
    ctx.beginPath();
    ctx.moveTo(x1 + 6, top + 10);
    ctx.lineTo(x1 + 6, bot - 20);
    ctx.quadraticCurveTo(x1 + 6, bot - 8, x1 + 14, bot - 8);
    var spec = ctx.createLinearGradient(x1, 0, x1 + 16, 0);
    spec.addColorStop(0, 'rgba(255,255,255,.34)');
    spec.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.strokeStyle = spec;
    ctx.lineWidth = 6;
    ctx.stroke();
    /* خط رفيع على اليمين */
    ctx.beginPath();
    ctx.moveTo(x2 - 3, top + 8);
    ctx.lineTo(x2 - 3, bot - r);
    ctx.strokeStyle = 'rgba(255,255,255,.18)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    /* فتحة الأنبوبة */
    ctx.beginPath();
    ctx.ellipse(cx, top, w / 2, 4, 0, 0, 6.2832);
    ctx.strokeStyle = 'rgba(235,255,250,.6)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();
  }

  /* ------------------------------ لهب ------------------------------ */
  function flame(ctx, cx, yBase, h, w, t, k) {
    if (k <= 0) return;
    var f = 1 + Math.sin(t * 9.3) * 0.06 + Math.sin(t * 4.7 + 1) * 0.035;
    var hh = h * k * f, ww = w * (0.95 + 0.05 * f);
    var tipX = cx + Math.sin(t * 3.1) * ww * 0.05;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    /* هالة خفيفة */
    var g = ctx.createRadialGradient(cx, yBase - hh * .32, 1, cx, yBase - hh * .32, ww * 1.9);
    g.addColorStop(0, 'rgba(120,185,255,.30)');
    g.addColorStop(.55, 'rgba(60,130,230,.12)');
    g.addColorStop(1, 'rgba(20,70,160,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(cx, yBase - hh * .32, ww * 1.9, 0, 6.2832); ctx.fill();

    function body(scale, c0, c1) {
      ctx.beginPath();
      ctx.moveTo(cx - ww * .3 * scale, yBase);
      ctx.bezierCurveTo(cx - ww * .58 * scale, yBase - hh * .26, cx - ww * .44 * scale, yBase - hh * .64, tipX, yBase - hh * scale);
      ctx.bezierCurveTo(cx + ww * .44 * scale, yBase - hh * .64, cx + ww * .58 * scale, yBase - hh * .26, cx + ww * .3 * scale, yBase);
      ctx.closePath();
      var gg = ctx.createLinearGradient(cx, yBase, cx, yBase - hh * scale);
      gg.addColorStop(0, c0); gg.addColorStop(.45, c1);
      gg.addColorStop(1, 'rgba(235,248,255,0)');
      ctx.fillStyle = gg;
      ctx.fill();
    }
    body(1, 'rgba(64,146,255,.80)', 'rgba(150,205,255,.50)');
    body(0.58, 'rgba(24,88,196,.75)', 'rgba(96,168,246,.34)');
    /* قلب لامع قريب من الفوهة */
    var cg = ctx.createRadialGradient(cx, yBase - hh * .16, 1, cx, yBase - hh * .16, ww * .34);
    cg.addColorStop(0, 'rgba(240,250,255,.85)');
    cg.addColorStop(.5, 'rgba(160,215,255,.35)');
    cg.addColorStop(1, 'rgba(120,190,255,0)');
    ctx.fillStyle = cg;
    ctx.beginPath(); ctx.arc(cx, yBase - hh * .16, ww * .34, 0, 6.2832); ctx.fill();
    ctx.restore();
  }

  function bunsen(ctx, cx, baseY, barrelTop, flameTop, grow, t) {
    shadow(ctx, cx, baseY - 2, 34, 7, .45);
    ctx.save();
    /* القاعدة */
    var bg2 = ctx.createLinearGradient(cx - 26, baseY - 12, cx + 26, baseY);
    bg2.addColorStop(0, '#5a6862'); bg2.addColorStop(.35, '#3d4a45'); bg2.addColorStop(1, '#26302c');
    ctx.fillStyle = bg2;
    roundRect(ctx, cx - 27, baseY - 11, 54, 11, 5); ctx.fill();
    /* جسم الموقد */
    var bar = ctx.createLinearGradient(cx - 9, 0, cx + 9, 0);
    bar.addColorStop(0, '#39443f'); bar.addColorStop(.28, '#8b9a93');
    bar.addColorStop(.55, '#5b6a64'); bar.addColorStop(1, '#2b3531');
    ctx.fillStyle = bar;
    roundRect(ctx, cx - 9, barrelTop, 18, baseY - barrelTop - 9, 3); ctx.fill();
    /* حلقة الهواء */
    ctx.fillStyle = '#1e2724';
    roundRect(ctx, cx - 12, barrelTop - 2, 24, 6, 3); ctx.fill();
    ctx.restore();
    flame(ctx, cx, barrelTop, barrelTop - flameTop, 26, t, grow);
  }

  /* --------------------------- مسحوق / كومة --------------------------- */
  function pile(ctx, cx, cy, w, h, cLight, cMid, cDark, seed) {
    ctx.save();
    /* كومة بحدود ناعمة */
    var g = ctx.createLinearGradient(cx - w / 2, cy - h, cx + w / 2, cy + h * .3);
    g.addColorStop(0, cLight); g.addColorStop(.55, cMid); g.addColorStop(1, cDark);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(cx - w / 2, cy);
    ctx.bezierCurveTo(cx - w * .42, cy - h * 1.05, cx + w * .42, cy - h * 1.05, cx + w / 2, cy);
    ctx.quadraticCurveTo(cx, cy + h * .55, cx - w / 2, cy);
    ctx.closePath();
    ctx.fill();
    /* حبيبات: نص منورة ونص غامقة */
    for (var i = 0; i < 70; i++) {
      var a = rnd(i + seed) * 6.2832, rr = Math.sqrt(rnd(i + seed + 7));
      var px = cx + Math.cos(a) * rr * w * .46;
      var py = cy - Math.abs(Math.sin(a)) * rr * h * .8 + h * .12;
      ctx.globalAlpha = .10 + rnd(i + 3) * .35;
      ctx.fillStyle = rnd(i + 5) > .5 ? cLight : cDark;
      ctx.beginPath(); ctx.arc(px, py, .6 + rnd(i + 9) * 1.3, 0, 6.2832); ctx.fill();
    }
    ctx.globalAlpha = 1;
    /* لمعة على القمة */
    ctx.globalAlpha = .22;
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.ellipse(cx - w * .08, cy - h * .55, w * .2, h * .18, -.2, 0, 6.2832);
    ctx.fill();
    ctx.restore();
  }

  /* --------------------------- قطرة زئبق --------------------------- */
  function bead(ctx, x, y, r) {
    var g = ctx.createRadialGradient(x - r * .35, y - r * .45, r * .1, x, y, r * 1.05);
    g.addColorStop(0, C.mercuryHi);
    g.addColorStop(.45, C.mercuryMid);
    g.addColorStop(.85, C.mercuryLow);
    g.addColorStop(1, '#4d5257');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill();
    /* انعكاس الأرضية في الأسفل */
    ctx.globalAlpha = .5;
    ctx.fillStyle = 'rgba(10,40,32,.85)';
    ctx.beginPath(); ctx.ellipse(x, y + r * .45, r * .55, r * .3, 0, 0, 6.2832); ctx.fill();
    ctx.globalAlpha = 1;
    /* لمعة صغيرة */
    ctx.fillStyle = 'rgba(255,255,255,.95)';
    ctx.beginPath(); ctx.arc(x - r * .3, y - r * .35, r * .22, 0, 6.2832); ctx.fill();
  }

  function mercuryPool(ctx, cx, cy, w, h) {
    var g = ctx.createLinearGradient(cx - w / 2, cy - h, cx + w / 2, cy + h);
    g.addColorStop(0, '#f2f5f6'); g.addColorStop(.3, '#c3c9cc');
    g.addColorStop(.62, '#8e9498'); g.addColorStop(1, '#5c6165');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(cx, cy, w / 2, h, 0, 0, 6.2832); ctx.fill();
    /* انعكاس الجدران الغامق في النص */
    ctx.globalAlpha = .35;
    ctx.fillStyle = '#12332a';
    ctx.beginPath(); ctx.ellipse(cx, cy + h * .25, w * .34, h * .5, 0, 0, 6.2832); ctx.fill();
    ctx.globalAlpha = 1;
    /* حد لامع رفيع على الحافة العليا */
    ctx.strokeStyle = 'rgba(255,255,255,.6)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.ellipse(cx, cy - h * .15, w / 2 - .6, h * .8, 0, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
    /* لمعة صغيرة */
    ctx.globalAlpha = .75;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.ellipse(cx - w * .13, cy - h * .28, w * .1, h * .22, 0, 0, 6.2832); ctx.fill();
    ctx.globalAlpha = 1;
    /* ظل تحت */
    ctx.strokeStyle = 'rgba(0,0,0,.35)';
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.ellipse(cx, cy + h * .1, w / 2, h * .95, 0, 0.1, Math.PI - 0.1); ctx.stroke();
  }

  /* ------------------------------ بوتقة ------------------------------ */
  function crucible(ctx, cx, top, bot, wTop, wBot) {
    shadow(ctx, cx, bot + 3, wBot * .95, 8, .55);
    var g = ctx.createLinearGradient(cx - wTop / 2, 0, cx + wTop / 2, 0);
    g.addColorStop(0, '#59655f'); g.addColorStop(.18, '#a9b4ad');
    g.addColorStop(.42, '#7c8882'); g.addColorStop(.72, '#9aa6a0'); g.addColorStop(1, '#4b5651');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(cx - wTop / 2, top);
    ctx.lineTo(cx + wTop / 2, top);
    ctx.lineTo(cx + wBot / 2, bot);
    ctx.lineTo(cx - wBot / 2, bot);
    ctx.closePath();
    ctx.fill();
    /* حافة علوية */
    ctx.beginPath();
    ctx.ellipse(cx, top, wTop / 2, 7, 0, 0, 6.2832);
    var rim = ctx.createLinearGradient(cx - wTop / 2, 0, cx + wTop / 2, 0);
    rim.addColorStop(0, '#c3ccc6'); rim.addColorStop(.5, '#8b968f'); rim.addColorStop(1, '#5d6862');
    ctx.fillStyle = rim;
    ctx.fill();
    /* جوه البوتقة (ضل) */
    ctx.beginPath();
    ctx.ellipse(cx, top + 1, wTop / 2 - 5, 5, 0, 0, 6.2832);
    ctx.fillStyle = 'rgba(20,32,28,.55)';
    ctx.fill();
  }

  /* --------------------------- قطعة طباشير --------------------------- */
  function lump(ctx, cx, cy, r, heat, white) {
    ctx.save();
    var pts = [], n = 9;
    for (var i = 0; i < n; i++) {
      var a = i / n * 6.2832;
      var rr = r * (0.82 + rnd(i + 2) * 0.3);
      pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * .88]);
    }
    var g = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
    g.addColorStop(0, white ? C.chalkWhite : C.chalk);
    g.addColorStop(.55, white ? '#e6e0d6' : C.chalk);
    g.addColorStop(1, white ? '#cfc8bc' : C.chalkShade);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (var j = 1; j < n; j++) {
      var p = pts[j], q = pts[(j + 1) % n];
      ctx.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2);
    }
    ctx.closePath();
    ctx.fill();
    /* نسيج: حبيبات ونقر */
    for (var k = 0; k < 34; k++) {
      var aa = rnd(k + 11) * 6.2832, rr2 = Math.sqrt(rnd(k + 4)) * r * .8;
      ctx.globalAlpha = .07 + rnd(k + 6) * .16;
      ctx.fillStyle = rnd(k + 8) > .5 ? '#ffffff' : '#8e877e';
      ctx.beginPath();
      ctx.arc(cx + Math.cos(aa) * rr2, cy + Math.sin(aa) * rr2 * .7, .5 + rnd(k + 1) * 1.2, 0, 6.2832);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    /* شقوق */
    ctx.strokeStyle = 'rgba(120,112,102,.5)';
    ctx.lineWidth = .9;
    ctx.beginPath();
    ctx.moveTo(cx - r * .34, cy - r * .3);
    ctx.lineTo(cx - r * .1, cy - r * .02);
    ctx.lineTo(cx + r * .2, cy - r * .16);
    ctx.stroke();
    /* توهج التسخين */
    if (heat > 0) {
      ctx.globalCompositeOperation = 'lighter';
      var hg = ctx.createRadialGradient(cx, cy, r * .2, cx, cy, r * 1.5);
      hg.addColorStop(0, 'rgba(255,190,90,' + (.85 * heat) + ')');
      hg.addColorStop(.5, 'rgba(255,120,20,' + (.55 * heat) + ')');
      hg.addColorStop(1, 'rgba(180,60,0,0)');
      ctx.fillStyle = hg;
      ctx.beginPath(); ctx.arc(cx, cy, r * 1.5, 0, 6.2832); ctx.fill();
    }
    ctx.restore();
  }

  /* ---------------------- ١) 2HgO → 2Hg + O₂ (حرارة) ---------------------- */
  SCENES.hgo = {
    dur: 11.5,
    draw: function (ctx, W, H, t) {
      var cx = W * 0.40, top = 10, bot = 176, tw = 66;
      var lit = clamp(t / 1.2, 0, 1);
      var dark = clamp((t - 1.4) / 3.0, 0, 1);
      var gas = clamp((t - 2.6) / 1.2, 0, 1);
      var hg = clamp((t - 6.2) / 3.0, 0, 1);
      var splintIn = clamp((t - 3.4) / 0.8, 0, 1);
      var splintLit = clamp((t - 4.9) / 0.6, 0, 1);

      bg(ctx, W, H);
      shadow(ctx, cx, 240, 60, 10, .5);
      bunsen(ctx, cx, 240, 204, bot - 6, lit, t);
      if (lit > 0) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        glowBall(ctx, cx, bot - 6, 66 * lit, 'rgba(255,150,60,.55)', .45 * lit);
        ctx.restore();
      }
      glassTube(ctx, cx, top, tw, bot, 24);

      /* المسحوق: أحمر برتقالي ← بني غامق، والكمية بتقل */
      var pw = 44 * (1 - 0.28 * dark), ph = 15 * (1 - 0.22 * dark);
      pile(ctx, cx, bot - 19,
        pw, ph,
        mix('#e0700f', '#6b3410', dark),
        mix(C.hgo, '#4d2410', dark),
        mix('#8a3a08', '#3a1d0c', dark),
        3);

      /* الزئبق المتجمّع في القاع — قدام المسحوق */
      if (hg > 0) mercuryPool(ctx, cx, bot - 7, 12 + 36 * hg, 4.5 + 6 * hg);
      if (lit > 0 && dark < 0.9) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        glowBall(ctx, cx, bot - 16, 30, 'rgba(255,120,30,.9)', .45 * (1 - dark));
        ctx.restore();
      }

      /* قطرات الزئبق على الجدار البارد */
      for (var i = 0; i < 10; i++) {
        var at = 5.4 + i * 0.42;
        var k = clamp((t - at) / 0.9, 0, 1);
        if (k <= 0) continue;
        var side = (i % 2 === 0) ? -1 : 1;
        var dx = cx + side * (tw / 2 - 8);
        var dy = 34 + i * 8 + (rnd(i) - .5) * 4;
        bead(ctx, dx, dy, (2.2 + rnd(i + 9) * 1.9) * k);
      }

      /* فقاعات الأكسجين */
      if (gas > 0) {
        ctx.save();
        for (var b = 0; b < 15; b++) {
          var yy = bot - 24 - ((t * 36 + b * 18 + rnd(b) * 22) % 110);
          if (yy < top + 14) continue;
          var bx = cx + Math.sin(b * 2.3 + t * 1.6) * 10;
          var br = 1.5 + rnd(b + 3) * 2.2;
          ctx.globalAlpha = .5 * gas;
          var bgd = ctx.createRadialGradient(bx - br * .3, yy - br * .3, 0, bx, yy, br);
          bgd.addColorStop(0, 'rgba(255,255,255,.9)');
          bgd.addColorStop(.7, 'rgba(200,240,255,.25)');
          bgd.addColorStop(1, 'rgba(180,230,255,.05)');
          ctx.fillStyle = bgd;
          ctx.beginPath(); ctx.arc(bx, yy, br, 0, 6.2832); ctx.fill();
          ctx.strokeStyle = 'rgba(255,255,255,.45)';
          ctx.lineWidth = .7;
          ctx.stroke();
        }
        ctx.restore();
      }

      /* الشظية المتوهجة */
      if (splintIn > 0) {
        var ex = cx + 92 - 82 * splintIn, ey = -6 + 40 * splintIn;
        ctx.save();
        var wg = ctx.createLinearGradient(cx + 92, -6, ex, ey);
        wg.addColorStop(0, '#a87f4f'); wg.addColorStop(1, '#6f5232');
        ctx.strokeStyle = wg;
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(cx + 96, -8); ctx.lineTo(ex, ey); ctx.stroke();
        if (splintLit < 1) {
          glowBall(ctx, ex, ey, 10, 'rgba(255,110,40,.95)', .8);
          ctx.fillStyle = '#7a2c0c';
          ctx.beginPath(); ctx.arc(ex, ey, 2.6, 0, 6.2832); ctx.fill();
        }
        if (splintLit > 0) {
          ctx.globalCompositeOperation = 'lighter';
          var fh = 20 * splintLit;
          var fg = ctx.createRadialGradient(ex, ey - fh * .4, 1, ex, ey - fh * .4, fh * 1.6);
          fg.addColorStop(0, 'rgba(255,255,230,.95)');
          fg.addColorStop(.45, 'rgba(255,205,110,.6)');
          fg.addColorStop(1, 'rgba(255,150,40,0)');
          ctx.fillStyle = fg;
          ctx.beginPath(); ctx.arc(ex, ey - fh * .4, fh * 1.6, 0, 6.2832); ctx.fill();
          ctx.fillStyle = 'rgba(255,252,225,.95)';
          ctx.beginPath();
          ctx.moveTo(ex, ey - fh);
          ctx.bezierCurveTo(ex + 6, ey - fh * .45, ex + 4, ey - 2, ex, ey + 3);
          ctx.bezierCurveTo(ex - 4, ey - 2, ex - 6, ey - fh * .45, ex, ey - fh);
          ctx.fill();
        }
        ctx.restore();
      }

      if (t < 4.2) label(ctx, 'أكسيد الزئبق الأحمر HgO', cx + tw / 2 + 12, 164, { size: 12 });
      if (gas > .2 && t < 8.4) label(ctx, 'أكسجين O₂', cx + tw / 2 + 14, 118, { size: 12 });
      if (hg > .2) label(ctx, 'زئبق فضي Hg', cx + tw / 2 + 14, 88, { size: 12 });
      if (splintLit > .3) label(ctx, W < 560 ? 'الشظية اشتعلت' : 'الشظية المتوهجة اشتعلت', W - 10, 28, { size: 12, align: 'right' });
    }
  };

  /* --------------------- ٢) CaCO₃ → CaO + CO₂ (حرارة) --------------------- */
  SCENES.caco3 = {
    dur: 12,
    draw: function (ctx, W, H, t) {
      var cx1 = W * 0.28, cx2 = W * 0.73;
      var lit = clamp(t / 1.4, 0, 1);
      var heat = clamp((t - 1.6) / 1.4, 0, 1);
      var glow = heat * (1 - clamp((t - 6.4) / 1.6, 0, 1) * .92);
      var co2 = clamp((t - 2.4) / 1.2, 0, 1);
      var milk = clamp((t - 3.0) / 4.2, 0, 1);
      var lime = clamp((t - 6.4) / 1.6, 0, 1);

      bg(ctx, W, H);
      shadow(ctx, cx1, 240, 62, 10, .5);
      shadow(ctx, cx2, 202, 34, 8, .45);

      /* أنبوبة ماء الجير */
      var lt = 66, lb = 200, lw = 50;
      glassTube(ctx, cx2, lt, lw, lb, 20);
      /* السائل */
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx2 - lw / 2 + 2, 122);
      ctx.lineTo(cx2 - lw / 2 + 2, lb - 12);
      ctx.quadraticCurveTo(cx2 - lw / 2 + 2, lb - 2, cx2, lb - 2);
      ctx.quadraticCurveTo(cx2 + lw / 2 - 2, lb - 2, cx2 + lw / 2 - 2, lb - 12);
      ctx.lineTo(cx2 + lw / 2 - 2, 122);
      ctx.closePath();
      var lg = ctx.createLinearGradient(cx2 - lw / 2, 0, cx2 + lw / 2, 0);
      lg.addColorStop(0, 'rgba(206,232,240,.55)');
      lg.addColorStop(.5, 'rgba(186,218,230,.32)');
      lg.addColorStop(1, 'rgba(206,232,240,.5)');
      ctx.fillStyle = lg;
      ctx.fill();
      if (milk > 0) {
        ctx.globalAlpha = .95 * milk;
        var mg2 = ctx.createLinearGradient(cx2 - lw / 2, 122, cx2 + lw / 2, lb);
        mg2.addColorStop(0, '#fdfefd'); mg2.addColorStop(.5, '#f0f2f0'); mg2.addColorStop(1, '#e2e6e3');
        ctx.fillStyle = mg2;
        ctx.fill();
        /* حبيبات كربونات الكالسيوم */
        ctx.globalAlpha = .8 * milk;
        for (var s = 0; s < 40; s++) {
          var sx = cx2 - lw / 2 + 5 + rnd(s) * (lw - 10);
          var sy = 128 + ((rnd(s + 40) * 62) + t * 4 * rnd(s + 7)) % 62;
          ctx.fillStyle = 'rgba(255,255,255,.95)';
          ctx.beginPath(); ctx.arc(sx, sy, .7 + rnd(s + 2) * 1.4, 0, 6.2832); ctx.fill();
        }
      }
      ctx.restore();
      /* سطح السائل */
      ctx.strokeStyle = 'rgba(255,255,255,.45)';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.ellipse(cx2, 122, lw / 2 - 2, 3, 0, 0, 6.2832); ctx.stroke();

      /* أنبوبة التوصيل */
      ctx.save();
      ctx.strokeStyle = 'rgba(226,246,240,.4)';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx1 + 32, 119);
      ctx.bezierCurveTo(cx1 + 96, 90, cx2 - 78, 72, cx2, 80);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.22)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx1 + 32, 116);
      ctx.bezierCurveTo(cx1 + 96, 87, cx2 - 78, 69, cx2, 77);
      ctx.stroke();
      ctx.restore();
      /* نهاية الأنبوبة جوه السائل */
      ctx.strokeStyle = 'rgba(226,246,240,.4)';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(cx2, 80); ctx.lineTo(cx2, 156);
      ctx.stroke();

      /* البوتقة وقطعة الطباشير */
      bunsen(ctx, cx1, 240, 206, 172, lit, t);
      crucible(ctx, cx1, 120, 174, 86, 52);
      lump(ctx, cx1, 137, 16 - 2 * lime, glow, lime > .55);
      /* النص الأمامي لحافة البوتقة فوق القطعة */
      ctx.save();
      ctx.strokeStyle = 'rgba(120,132,125,.9)';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(cx1, 120, 43, 7, 0, 0.12, Math.PI - 0.12);
      ctx.stroke();
      ctx.restore();

      /* فقاعات الغاز */
      if (co2 > 0) {
        ctx.save();
        for (var b = 0; b < 12; b++) {
          var u = (t * 0.42 + b / 12) % 1;
          var it = 1 - u;
          var bx = it * it * it * (cx1 + 32) + 3 * it * it * u * (cx1 + 96) + 3 * it * u * u * (cx2 - 78) + u * u * u * cx2;
          var by = it * it * it * 119 + 3 * it * it * u * 90 + 3 * it * u * u * 72 + u * u * u * 80;
          ctx.globalAlpha = .85 * co2;
          var gg2 = ctx.createRadialGradient(bx - .5, by - .5, 0, bx, by, 3);
          gg2.addColorStop(0, 'rgba(255,255,255,.95)');
          gg2.addColorStop(1, 'rgba(220,245,255,.15)');
          ctx.fillStyle = gg2;
          ctx.beginPath(); ctx.arc(bx, by, 2 + rnd(b) * 1.7, 0, 6.2832); ctx.fill();
        }
        /* صاعدة في ماء الجير */
        for (var b2 = 0; b2 < 8; b2++) {
          var rise = (t * 24 + b2 * 11) % 70;
          ctx.globalAlpha = .5 * co2;
          ctx.strokeStyle = 'rgba(255,255,255,.9)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(cx2 + (rnd(b2 + 5) - .5) * 22, lb - 14 - rise, 2 + rnd(b2 + 8) * 1.8, 0, 6.2832);
          ctx.stroke();
        }
        ctx.restore();
      }

      var nar = W < 560;
      var t1 = lime < .5 ? (nar ? 'CaCO₃' : 'كربونات الكالسيوم CaCO₃') : (nar ? 'CaO — أبيض' : 'أكسيد الكالسيوم CaO — أبيض');
      label(ctx, t1, cx1 - 50, 152, { size: nar ? 11 : 11.5, align: 'right' });
      label(ctx, milk < .35 ? 'ماء الجير — صافي' : 'ماء الجير — لَبَني', cx2, 52, { size: nar ? 11 : 11.5, align: 'center' });
      if (co2 > .3) label(ctx, nar ? 'CO₂' : 'ثاني أكسيد الكربون CO₂', W - 8, nar ? 26 : 34, { size: nar ? 11 : 11.5, align: 'right' });
      if (glow > .35) label(ctx, 'يتوهج برتقالي', cx1 - 50, 116, { size: nar ? 11 : 11.5, align: 'right' });
    }
  };

  /* --------------------- ٣) تغيّر لون راسب كلوريد الفضة بالضوء --------------------- */
  SCENES.agcl = {
    dur: 11,
    draw: function (ctx, W, H, t) {
      var pw = Math.min(210, W * 0.50), ph = 128;
      var px = W * 0.46 - pw / 2, py = 54;
      var rays = clamp(t / 1.4, 0, 1);
      var dark = clamp((t - 1.5) / 4.6, 0, 1);
      var lift = clamp((t - 7.6) / 1.6, 0, 1);
      var coinX = px + pw / 2 + lift * (pw * 0.5);
      var coinY = py + ph / 2 - lift * 40;

      bg(ctx, W, H);
      shadow(ctx, px + pw / 2, py + ph + 6, pw * .55, 10, .5);

      /* شمس */
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      glowBall(ctx, W - 30, 24, 60, 'rgba(255,238,180,.9)', .75 * rays);
      ctx.strokeStyle = 'rgba(255,240,190,.35)';
      ctx.lineWidth = 3;
      for (var i = 0; i < 6; i++) {
        ctx.beginPath();
        ctx.moveTo(W - 74 + i * 8, 4 + i * 7);
        ctx.lineTo(W - 150 + i * 12, 78 + i * 9);
        ctx.stroke();
      }
      ctx.restore();

      /* الورقة المطلية */
      ctx.save();
      ctx.fillStyle = C.agcl;
      roundRect(ctx, px, py, pw, ph, 3); ctx.fill();
      /* نسيج الورق */
      for (var s = 0; s < 160; s++) {
        ctx.globalAlpha = .04 + rnd(s) * .05;
        ctx.fillStyle = rnd(s + 3) > .5 ? '#ffffff' : '#d9d6d2';
        ctx.fillRect(px + rnd(s + 1) * pw, py + rnd(s + 9) * ph, 1.6, 1.2);
      }
      ctx.globalAlpha = 1;
      /* الدكنة: أبيض ← بنفسجي ← رمادي ← غامق */
      var k1 = clamp(dark / .45, 0, 1), k2 = clamp((dark - .45) / .3, 0, 1), k3 = clamp((dark - .75) / .25, 0, 1);
      var col = mix(C.agcl, C.agclViolet, k1);
      if (k2 > 0) col = mix(C.agclViolet, C.agclGrey, k2);
      if (k3 > 0) col = mix(C.agclGrey, C.agclDark, k3);
      ctx.globalAlpha = .96;
      ctx.fillStyle = col;
      roundRect(ctx, px, py, pw, ph, 3); ctx.fill();
      /* حبيبات الفضة */
      if (dark > .2) {
        for (var g2 = 0; g2 < 220; g2++) {
          ctx.globalAlpha = (.05 + rnd(g2) * .3) * dark;
          ctx.fillStyle = rnd(g2 + 2) > .45 ? '#111111' : '#9d95b5';
          ctx.fillRect(px + rnd(g2 + 5) * pw, py + rnd(g2 + 7) * ph, 1.4, 1.4);
        }
      }
      ctx.globalAlpha = 1;
      /* حدود الورقة */
      ctx.strokeStyle = 'rgba(20,40,34,.4)';
      ctx.lineWidth = 1;
      roundRect(ctx, px, py, pw, ph, 3); ctx.stroke();
      ctx.restore();

      /* المكان اللي كانت فيه العملة */
      if (lift > 0.02) {
        ctx.save();
        ctx.globalAlpha = clamp(lift * 1.6, 0, 1);
        var wg = ctx.createRadialGradient(px + pw / 2, py + ph / 2, 2, px + pw / 2, py + ph / 2, 30);
        wg.addColorStop(0, '#ffffff'); wg.addColorStop(.8, '#f7f6f3'); wg.addColorStop(1, 'rgba(247,246,243,0)');
        ctx.fillStyle = wg;
        ctx.beginPath(); ctx.arc(px + pw / 2, py + ph / 2, 30, 0, 6.2832); ctx.fill();
        ctx.restore();
      }

      /* العملة المعدنية */
      ctx.save();
      shadow(ctx, coinX, coinY + 26, 26, 7, .45 * (1 - lift * .6));
      var cg = ctx.createLinearGradient(coinX - 26, coinY - 26, coinX + 26, coinY + 26);
      cg.addColorStop(0, '#f6e2a6'); cg.addColorStop(.4, '#d9b95a');
      cg.addColorStop(.7, '#b8942f'); cg.addColorStop(1, '#7d6218');
      ctx.fillStyle = cg;
      ctx.beginPath(); ctx.arc(coinX, coinY, 26, 0, 6.2832); ctx.fill();
      ctx.strokeStyle = 'rgba(255,246,205,.75)';
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(coinX, coinY, 24, -2.6, -0.5); ctx.stroke();
      ctx.strokeStyle = 'rgba(96,72,10,.55)';
      ctx.beginPath(); ctx.arc(coinX, coinY, 19, 0, 6.2832); ctx.stroke();
      /* نقش */
      ctx.fillStyle = 'rgba(96,72,10,.5)';
      ctx.font = '700 15px "Segoe UI",Tahoma,sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('١', coinX, coinY + 6);
      ctx.restore();

      var nar2 = W < 560;
      if (dark < .3) label(ctx, nar2 ? 'AgCl — أبيض' : 'كلوريد الفضة AgCl — أبيض', px + pw / 2, py + ph + 40, { size: 12, align: 'center' });
      else label(ctx, nar2 ? 'Ag — بنفسجي ثم رمادي' : 'فضة معدنية Ag — بنفسجي ثم رمادي', px + pw / 2, py + ph + 40, { size: 12, align: 'center' });
      if (lift > .05) label(ctx, 'المكان المغطى فضل أبيض', px + pw / 2, py - 10, { size: 12, align: 'center' });
      else label(ctx, 'عملة معدنية معتمة', coinX, coinY - 34, { size: 11.5, align: 'center' });
    }
  };

  /* نصوص التعليق تحت كل مرحلة */
  var CAPS = {
    hgo: [
      'بنشعل اللهب تحت أنبوبة فيها مسحوق أكسيد الزئبق الأحمر.',
      'المسحوق بيبدأ يسودّ من تحت: الحرارة بتبدأ تكسر روابط المركب.',
      'غاز أكسجين بيتصاعد، والشظية المتوهجة (جمرة من غير لهب) بتشتعل من جديد جوه الأنبوبة.',
      'قطرات زئبق فضي لامعة بتتكوّن على الجزء البارد، وبتتجمّع في القاع بعد التبريد.'
    ],
    caco3: [
      'بنضع كربونات الكالسيوم في بوتقة على لهب قوي، والغاز بيتوصّل لأنبوبة ماء جير.',
      'الحجر بيسخن بشدة وبيتوهج برتقالي قبل ما يتفكك.',
      'ثاني أكسيد الكربون بيتصاعد وبيعدّي على ماء الجير، فبيعكّره ويخليه لَبَني.',
      'الناتج الصلب أكسيد كالسيوم أبيض (جير حي)، وده اللي بيستخدم في صناعة الجير والزجاج.'
    ],
    agcl: [
      'راسب كلوريد الفضة أبيض على ورقة، وده اللي اتكوّن في تفاعل الترسيب (ص١١).',
      'بنعرّضه لضوء قوي، وجزء منه مغطى بعملة معتمة.',
      'الجزء المعرّض بيتحول بنفسجي، وبعدها رمادي غامق، لأن الفضة المعدنية بتتكوّن.',
      'لما نشيل العملة، المكان اللي كانت مغطياه يفضل أبيض — وده أساس التصوير الفوتوغرافي.'
    ]
  };

  /* ------------------------------ المسرح ------------------------------ */
  function Stage() {
    var wrap = h('div', 'azd-stage');
    var cv = document.createElement('canvas');
    var cap = h('div', 'azd-cap', '');
    wrap.appendChild(cv);
    wrap.appendChild(cap);
    var ctx = cv.getContext('2d');
    var W = 640, H = 250, t = 0, t0 = 0, raf = null, sceneId = 'hgo', playing = true, frozen = null;

    function fit() {
      var r = cv.getBoundingClientRect();
      var dpr = window.devicePixelRatio || 1;
      W = Math.max(260, r.width || 640);
      H = 250;
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function frame(tv) {
      var sc = SCENES[sceneId];
      ctx.clearRect(0, 0, W, H);
      if (sc) sc.draw(ctx, W, H, tv);
    }

    function loop() {
      raf = requestAnimationFrame(loop);
      if (frozen != null) { frame(frozen); return; }
      var sc = SCENES[sceneId];
      var dur = sc ? sc.dur : 10;
      t = (performance.now() - t0) / 1000;
      if (t > dur) { t0 = performance.now(); t = 0; }
      frame(t);
      if (onTick) onTick(sceneId, t);
    }

    var onTick = null;

    var api = {
      el: wrap,
      setScene: function (id) { sceneId = id; frozen = null; t0 = performance.now(); t = 0; frame(0); if (onTick) onTick(id, 0); },
      freezeAt: function (tv) { frozen = tv; frame(tv); if (onTick) onTick(sceneId, tv); },
      play: function () { playing = true; t0 = performance.now() - t * 1000; if (!raf) loop(); },
      stop: function () { playing = false; if (raf) { cancelAnimationFrame(raf); raf = null; } },
      seek: function (tv) { t = tv; frame(tv); if (onTick) onTick(sceneId, tv); },
      setCap: function (s) { cap.textContent = s; },
      onTick: function (fn) { onTick = fn; },
      resize: function () { fit(); frame(t); },
      frame: frame
    };
    wrap.__azdStage = api;
    return api;
  }

  /* ------------------------------- التركيب ------------------------------- */
  function mount(root) {
    if (!root) return;
    if (!document.getElementById('azd-css')) {
      var st = document.createElement('style');
      st.id = 'azd-css';
      st.textContent = CSS;
      document.head.appendChild(st);
    }
    root.innerHTML = '';
    var box = h('div', 'azd');

    var head = h('div', 'azd-card');
    head.appendChild(h('div', 'azd-h', 'معمل الانحلال: شكل التفاعل الحقيقي'));
    head.appendChild(h('p', 'azd-sub', 'تفاعلات الانحلال في الدرس الأول من كتاب العلوم — الصف الثالث الإعدادي الأزهري، الترم الأول. بنشوف كل تفاعل زي ما بيحصل في المعمل: اللون، الغاز، اختبار الشظية المتوهجة، تعكّر ماء الجير، وشكل الناتج.'));
    var tabs = h('div', 'azd-tabs');
    head.appendChild(tabs);
    box.appendChild(head);

    var stageCard = h('div', 'azd-card');
    var stage = Stage();
    stageCard.appendChild(stage.el);
    var stepsRow = h('div', 'azd-steps');
    stageCard.appendChild(stepsRow);
    var ctrls = h('div', 'azd-ctrls');
    var btnPlay = h('button', 'azd-btn', 'شغّل المشهد');
    var btnReplay = h('button', 'azd-btn ghost', 'من الأول');
    ctrls.appendChild(btnPlay); ctrls.appendChild(btnReplay);
    stageCard.appendChild(ctrls);
    box.appendChild(stageCard);

    var info = h('div', 'azd-card');
    box.appendChild(info);

    root.appendChild(box);

    var current = DECOMP[0];

    function chips(r) {
      stepsRow.innerHTML = '';
      r.steps.forEach(function (s) {
        var c = h('span', 'azd-step', s.label);
        stepsRow.appendChild(c);
      });
    }

    function caption(r, tv) {
      var idx = 0;
      for (var i = 0; i < r.steps.length; i++) if (tv >= r.steps[i].at) idx = i;
      Array.prototype.forEach.call(stepsRow.children, function (c, i) {
        c.className = 'azd-step' + (i === idx ? ' on' : '');
      });
      var arr = CAPS[r.id] || [];
      stage.setCap(arr[idx] || r.name);
    }

    function infoCard(r) {
      info.innerHTML = '';
      var top = h('div');
      top.style.marginBottom = '6px';
      top.appendChild(h('span', 'azd-type', r.kind));
      var pg = h('span', 'azd-page', '  الكتاب ' + r.page);
      top.appendChild(pg);
      info.appendChild(top);
      info.appendChild(h('div', 'azd-eq', r.eq));

      var ul = h('ul', 'azd-obs');
      r.obs.forEach(function (o) { ul.appendChild(h('li', null, o)); });
      info.appendChild(ul);

      var why = h('p', 'azd-line');
      why.innerHTML = '<b>ليه بيحصل كده:</b> ' + r.why;
      info.appendChild(why);

      if (r.safety) {
        var n = h('div', 'azd-note');
        n.appendChild(h('div', 'azd-h', 'تنبيه سلامة'));
        n.appendChild(h('p', null, r.safety));
        info.appendChild(n);
      }
      if (r.note) {
        var n2 = h('div', 'azd-note');
        n2.appendChild(h('div', 'azd-h', 'ملاحظة على المصدر'));
        n2.appendChild(h('p', null, r.note));
        info.appendChild(n2);
      }

      var bookLine = h('div', 'azd-book');
      bookLine.innerHTML = 'المصدر الأساسي: <b>كتاب العلوم الرسمي — الثالث الإعدادي الأزهري، الترم الأول 2026/2027، ' + r.page + '</b>';
      info.appendChild(bookLine);

      var src = document.createElement('details');
      src.className = 'azd-src';
      var sum = document.createElement('summary');
      sum.textContent = 'المصادر (' + r.sources.length + ') — الكتاب + مصادر كيميائية وفيديو';
      src.appendChild(sum);
      var sul = h('ul');
      r.sources.forEach(function (s) {
        var li = h('li');
        var a = document.createElement('a');
        a.href = s.u; a.target = '_blank'; a.rel = 'noopener noreferrer';
        a.textContent = s.u;
        li.appendChild(h('span', 'azd-st', s.t));
        li.appendChild(a);
        sul.appendChild(li);
      });
      src.appendChild(sul);
      info.appendChild(src);
    }

    function select(id) {
      var r = null;
      DECOMP.forEach(function (d) { if (d.id === id) r = d; });
      if (!r) r = DECOMP[0];
      current = r;
      Array.prototype.forEach.call(tabs.children, function (b) {
        b.className = 'azd-tab' + (b.dataset.id === r.id ? ' on' : '');
      });
      chips(r);
      infoCard(r);
      stage.setScene(r.scene);
      stage.onTick(function (sid, tv) { caption(r, tv); });
      caption(r, 0);
      stage.play();
    }

    DECOMP.forEach(function (r) {
      var b = h('button', 'azd-tab');
      b.dataset.id = r.id;
      b.appendChild(h('b', null, r.short));
      b.appendChild(h('small', null, r.eq));
      b.onclick = function () { select(r.id); };
      tabs.appendChild(b);
    });

    btnPlay.onclick = function () { stage.play(); };
    btnReplay.onclick = function () { stage.setScene(current.scene); stage.play(); };
    window.addEventListener('resize', function () { stage.resize(); });

    select('hgo');
    setTimeout(function () { stage.resize(); }, 60);
  }

  /* --------------------------- الواجهة البرمجية --------------------------- */
  NS.labs['lab-decomposition'] = {
    id: 'lab-decomposition',
    title: 'معمل الانحلال',
    unit: 'الوحدة الأولى — التفاعلات الكيميائية وآثارها البيئية (الدرس الأول)',
    mount: mount
  };

  NS.decompLab = {
    data: DECOMP,
    scenes: SCENES,
    mount: mount,
    /* معاينة ثابتة في لحظة محددة — مستخدمة في السكرين شوت */
    preview: function (el, id, tv) {
      mount(el);
      var r = DECOMP[0];
      DECOMP.forEach(function (d) { if (d.id === id) r = d; });
      var tabs = el.querySelectorAll('.azd-tab');
      for (var i = 0; i < tabs.length; i++) {
        if (tabs[i].dataset.id === r.id) tabs[i].click();
      }
      setTimeout(function () {
        var cv = el.querySelector('canvas');
        if (!cv) return;
        var wrap = cv.parentNode;
        if (wrap.__azdStage) { wrap.__azdStage.freezeAt(tv); return; }
        var sc = SCENES[r.scene];
        var ctx = cv.getContext('2d');
        var dpr = window.devicePixelRatio || 1;
        var W = Math.max(260, wrap.getBoundingClientRect().width || 640);
        cv.width = Math.round(W * dpr); cv.height = Math.round(250 * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, W, 250);
        sc.draw(ctx, W, 250, tv);
        var idx = 0;
        for (var j = 0; j < r.steps.length; j++) if (tv >= r.steps[j].at) idx = j;
        var steps = el.querySelectorAll('.azd-step');
        for (var k = 0; k < steps.length; k++) steps[k].className = 'azd-step' + (k === idx ? ' on' : '');
        var capEl = el.querySelector('.azd-cap');
        if (capEl) capEl.textContent = (CAPS[r.id] || [])[idx] || r.name;
      }, 120);
    }
  };

  /* التحميل التلقائي */
  function auto() {
    var nodes = document.querySelectorAll('[data-science-lab="lab-decomposition"]');
    for (var i = 0; i < nodes.length; i++) mount(nodes[i]);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto);
  else auto();
})();
