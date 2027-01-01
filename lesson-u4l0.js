/* =====================================================================
   lesson-u4l0.js — صفحة الدرس الأول: السجل الحفري
   الوحدة الرابعة — العلوم «اكتشف وتعلم» — الصف الثالث الإعدادي الأزهري
   الترم الأول 2026/2027 — الكتاب ص٨٥–٩٤ (صفحة الكتاب = صفحة PDF − ٧)

   ملف مستقل: لا مكتبات خارجية ولا شبكة، ولا يلمس أي ملف من ملفات المحرك.
   الاستخدام:
     <script src="lesson-u4l0.js"></script>
     <div data-science-widget="lesson-u4-l0"></div>
   أو: AzharScience.widgets['lesson-u4-l0'].mount(el)

   كل نص علمي هنا من الكتاب نفسه (ص٨٥–٩٤). الشرح المبسّط والأمثلة بتتقرا من
   data-explain-science.js وdata-examples-science.js وقت العرض، مش مكتوبة هنا.
   ===================================================================== */
(function () {
  'use strict';
  var NS = (window.AzharScience = window.AzharScience || { labs: {}, widgets: {} });
  if (!NS.widgets) NS.widgets = {};
  if (!NS.labs) NS.labs = {};
  var ID = 'lesson-u4-l0';
  var LS = 'azhar.u4l0.v2';          /* v2: مفتاح جديد، فتقدّم النسخة القديمة ما يتلخبطش */
  var FIG = 'assets/figures/science/';

  function h(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function p(cls, txt) { return h('p', cls, txt); }
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
  function L(txt) { var s = h('span', 'azp30-ltr', txt); return s; }

  /* ---------------- التقدّم: مفاتيح ثابتة بالمعنى، مش بترتيب المصفوفة ---------------- */
  var KEYS = ['intro', 'fossils', 'body', 'trace', 'mold', 'petrified', 'activity2', 'check1', 'record', 'extinction', 'relations', 'environments', 'diversity', 'anatomy', 'importance', 'review', 'simple', 'life', 'lab', 'quiz'];
  function fresh() { var o = {}; for (var i = 0; i < KEYS.length; i++) o[KEYS[i]] = 0; return { v: 2, done: o }; }
  function load() {
    try {
      var o = JSON.parse(window.localStorage.getItem(LS) || 'null');
      if (!o || typeof o !== 'object' || o.v !== 2) return fresh();
      var f = fresh();
      for (var k in f.done) if (o.done && o.done[k]) f.done[k] = 1;   /* أي مفتاح مش معروف بيتجاهل */
      if (o.pos && KEYS.indexOf(o.pos) >= 0) f.pos = o.pos;            /* آخر مكان وقفت فيه */
      return f;
    } catch (e) { return fresh(); }
  }
  function save(s) { try { window.localStorage.setItem(LS, JSON.stringify(s)); } catch (e) { } }

  var CSS = [
    '.azp30{font-family:"Segoe UI",Tahoma,"Noto Naskh Arabic",serif;direction:rtl;color:#12211b;max-width:860px;margin:0 auto;}',
    '.azp30 *{box-sizing:border-box;}',
    '.azp30-hero{background:linear-gradient(160deg,#0c3a2d,#15523f);color:#f6f1e2;border-radius:22px;padding:20px 20px 18px;}',
    '.azp30-kick{display:flex;gap:8px;align-items:center;font-size:11.5px;color:#cfe6da;flex-wrap:wrap;}',
    '.azp30-kick .dot{width:7px;height:7px;border-radius:50%;background:#c8a53c;display:inline-block;}',
    '.azp30-hero h1{margin:8px 0 6px;font-size:24px;line-height:1.45;color:#fff;}',
    '.azp30-hero h1 em{color:#efdca6;font-style:normal;}',
    '.azp30-hero .sub{font-size:13px;line-height:1.95;color:#dcefe4;margin:0;}',
    '.azp30-meta{display:flex;gap:6px;flex-wrap:wrap;margin-top:12px;}',
    '.azp30-meta span{background:rgba(255,255,255,.1);border:1px solid rgba(239,220,166,.28);color:#efdca6;',
    'font-size:11px;padding:4px 9px;border-radius:999px;}',
    '.azp30-goals{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-top:12px;}',
    '.azp30-goal{background:rgba(255,255,255,.07);border:1px solid rgba(239,220,166,.18);border-radius:12px;padding:8px 10px;display:flex;gap:8px;font-size:12px;line-height:1.7;}',
    '.azp30-goal b{color:#efdca6;flex:0 0 auto;}',
    '.azp30-prog{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:10px;background:#fff;border:1px solid #e6e1d3;',
    'border-radius:14px;padding:9px 12px;margin:14px 0;font-size:12px;color:#0c3a2d;box-shadow:0 6px 18px rgba(12,58,45,.06);}',
    '.azp30-prog .bar{flex:1;height:8px;background:#eae4d6;border-radius:999px;overflow:hidden;}',
    '.azp30-prog .bar i{display:block;height:100%;background:linear-gradient(90deg,#2f7d5d,#7bc4a2);width:0;transition:width .35s;}',
    '.azp30-prog .num{font-weight:700;color:#15523f;min-width:38px;text-align:left;}',
    '.azp30-sec{background:#fff;border:1px solid #e6e1d3;border-radius:18px;padding:16px;margin-bottom:14px;}',
    '.azp30-h{display:flex;align-items:center;gap:9px;margin-bottom:6px;}',
    '.azp30-h .k{width:26px;height:26px;border-radius:9px;background:#f7f4ec;border:1px solid #e6e1d3;color:#0c3a2d;',
    'display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;flex:0 0 auto;}',
    '.azp30-h h2{margin:0;font-size:16px;color:#0c3a2d;line-height:1.5;}',
    '.azp30-h .tag{margin-inline-start:auto;font-size:11px;color:#8a8574;background:#f7f4ec;border:1px solid #e6e1d3;',
    'border-radius:999px;padding:3px 8px;flex:0 0 auto;}',
    '.azp30-lead{font-size:13px;line-height:2;color:#3a4a42;margin:6px 0 12px;}',
    '.azp30-card{background:#fcfbf7;border:1px solid #e6e1d3;border-radius:14px;padding:12px;margin-bottom:10px;}',
    '.azp30-card h3{margin:0 0 6px;font-size:13.5px;color:#15523f;}',
    '.azp30-card p,.azp30-card li{font-size:12.5px;line-height:1.95;color:#2b3a33;}',
    '.azp30-card ul{margin:6px 0 0;padding-inline-start:20px;}',
    '.azp30-fig{margin:10px 0;border:1px solid #e6e1d3;border-radius:14px;overflow:hidden;background:#f2efe6;}',
    '.azp30-fig img{width:100%;max-height:260px;object-fit:contain;display:block;}',
    '.azp30-fig figcaption{font-size:11.5px;color:#5a4a1e;background:#fdf6e3;border-top:1px solid #e6d29a;padding:7px 10px;line-height:1.7;}',
    '.azp30-note{background:#fdf6e3;border:1px solid #e6d29a;border-radius:12px;padding:9px 11px;font-size:12px;line-height:1.9;color:#5a4a1e;margin-top:8px;}',
    '.azp30-ltr{direction:ltr;unicode-bidi:isolate;display:inline-block;}',
    '.azp30-done{display:inline-flex;align-items:center;gap:6px;font-size:12px;border:1px solid #0c3a2d;background:#fff;',
    'color:#0c3a2d;border-radius:999px;padding:6px 12px;cursor:pointer;font-family:inherit;margin-top:8px;}',
    '.azp30-done.on{background:#2f7d5d;border-color:#2f7d5d;color:#fff;}',
    '.azp30-acts{display:flex;gap:8px;flex-wrap:wrap;margin:14px 0;}',
    '.azp30-btn{font-family:inherit;font-size:13px;border-radius:12px;padding:10px 16px;cursor:pointer;border:1px solid #0c3a2d;',
    'background:#0c3a2d;color:#fff;}',
    '.azp30-btn.ghost{background:#fff;color:#0c3a2d;}',
    '.azp30-mount{margin-top:10px;}',
    '.azp30-wbox{background:#fff;border:1px solid #d9d3c3;border-radius:16px;padding:10px;margin-top:10px;box-shadow:0 8px 22px rgba(12,58,45,.06);}',
    '.azp30-wbar{display:flex;align-items:center;gap:8px;margin:0 2px 10px;}',
    '.azp30-wbar .wt{font-size:12.5px;font-weight:700;color:#0c3a2d;}',
    '.azp30-wbar .ws{margin-inline-start:auto;font-size:11px;color:#8a8574;background:#f7f4ec;border:1px solid #e6e1d3;border-radius:999px;padding:2px 8px;}',
    '.azp30-wbody2{background:#fcfbf7;border:1px solid #efeade;border-radius:12px;padding:10px;margin-top:8px;}',
    '.azp30-wbody{background:#fcfbf7;border:1px solid #efeade;border-radius:12px;padding:10px;}',
    '.azp30-src{font-size:11px;color:#8a8574;margin-top:8px;line-height:1.7;}'
  ].join('');

  /* ---------------- محتوى الأجزاء (من الكتاب) ---------------- */
  var SECS = [
    { key: 'intro', n: 1, title: 'تهيئة الدرس: أزمنة مختلفة من تاريخ الأرض', tag: 'ص٨٥',
      lead: 'صورة تمثل كائنات حية عاشت في أزمنة مختلفة من تاريخ الأرض. يبحث هذا الدرس عن الأفكار التي تساعد في الإجابة عن هذه التساؤلات: كيف عرف العلماء أن الديناصورات عاشت قبل ملايين السنين؟ وكيف يساعد السجل الحفري العلماء على فهم تاريخ الأرض؟ (ص٨٥).',
      cards: [{ h: 'مصطلحات الدرس', li: ['الحفريات ⁦Fossils⁩ — بقايا أو آثار كائنات عاشت في العصور الجيولوجية القديمة.', 'السجل الحفري ⁦Fossil Record⁩ — جميع الحفريات المحفوظة طبيعيًا التي تم اكتشافها.', 'الانقراض الجماعي ⁦Mass Extinction⁩ — اختفاء أعداد كبيرة من الكائنات في وقت قصير نسبيًا.', 'العلاقات التطورية ⁦Evolutionary Relationships⁩ — روابط الأصل المشترك بين الكائنات.', 'الانتخاب الطبيعي ⁦Natural Selection⁩ والطفرات الجينية ⁦Genetic Mutations⁩ والانعزال الجغرافي ⁦Geographic Isolation⁩.', 'التشريح المقارن ⁦Comparative Anatomy⁩ — التراكيب المتماثلة ⁦Homologous Structures⁩ والتراكيب المتناظرة ⁦Analogous Structures⁩.', 'الحفريات الانتقالية ⁦Transitional Fossils⁩ — حفريات تجمع صفات مجموعتين.'] }, { h: 'المفاهيم المتقاطعة', li: ['التغير والثبات.', 'السبب والنتيجة.'] }, { h: 'المهارات والقيم', li: ['المهارات: التواصل – النمذجة.', 'القيم: احترام الملكية الفكرية.', 'القضايا: تقييم أدلة تاريخ الأرض.'] }],
      figs: [] },
    { key: 'fossils', n: 2, title: 'ما الحفريات؟ ونشاط ١', tag: 'ص٨٦',
      lead: 'الحفريات هي بقايا أو آثار كائنات كالنباتات والحيوانات والكائنات الدقيقة عاشت في العصور الجيولوجية القديمة، وقد حفظت هذه البقايا ظروف بيئية خاصة بعد موت الكائن، وفي حالات نادرة حفظت الكائن كاملًا (ص٨٦). تتكون الحفريات غالبًا بعدما يُدفن الكائن بسرعة بعد موته في وسط مناسب يحميه من التحلل، مثل (ص٨٦):',
      cards: [{ h: 'أوساط التحفر الأربعة', li: ['الرواسب: فتات من الطين أو الرمل أو الحجر الجيري.', 'الجليد الدائم: طبقة متجمدة لا تذوب لفترات طويلة.', 'القار الطبيعي: أحد أشكال البترول الخام.', 'الكهرمان: مادة تنتج عن تصلب الراتنج، وهي مادة لزجة تفرزها بعض الأشجار.'] }, { h: 'نشاط ١ (حل): آثار أقدام على الرمل', li: ['الشكل (١) يوضح آثار أقدام وجدت على الرمال في منطقة ما.', '(١) ما نوع الكائنات المحتملة التي تركت هذه الآثار؟', '(٢) ما تسلسل الأحداث الذي يمكن استنتاجه من الآثار؟', '(٣) ما الأدلة التي تؤيد استنتاجاتك؟'] }, { h: 'لماذا هذا الأثر حفرية؟', p: ['لأن حفريات الأثر، مثل آثار الأقدام أو المسارات أو الحفور أو الفضلات المتحجرة، تدل على سلوك الكائن أو نوع غذائه (ص٨٧).'] }],
      figs: [['science-3-0-02.jpg', 'شكل (٢): الحفريات في أوساط مختلفة — ص٨٦'], ['science-3-0-01.jpg', 'شكل (١): آثار أقدام — ص٨٦']] },
    { key: 'body', n: 3, title: 'حفريات جسم الكائن', tag: 'ص٨٦',
      lead: 'النوع الأول من أنواع الحفريات: حفريات جسم الكائن، وتشمل أجزاء من جسم الكائن مثل حفريات العظام، والأسنان، والأصداف، وجذوع الأشجار، وأوراق النبات، أو الكائن كاملًا مثل حفريات الحشرات العالقة في الكهرمان، وحفرية الماموث في الجليد (شكل ٣، ص٨٦).',
      cards: [{ h: 'أمثلة من الشكل (٣)', li: ['حفرية عظام وأسنان.', 'حفرية نبات.', 'حفرية حشرة في الكهرمان.', 'حفرية الماموث في الجليد.'] }],
      figs: [['science-3-0-19.jpg', 'شكل (٣): حفريات جسم الكائن — ص٨٦']] },
    { key: 'trace', n: 4, title: 'حفريات الأثر', tag: 'ص٨٧',
      lead: 'النوع الثاني: حفريات الأثر، مثل آثار أقدام، أو مسارات، أو حفور، أو فضلات متحجرة تدل على سلوك الكائن أو نوع غذائه (شكل ٤، ص٨٧).',
      cards: [{ h: 'أمثلة', li: ['حفرية أثر أنفاق ديدان.', 'حفرية أثر جحر.', 'حفرية أثر قدم ديناصور.'] }, { h: 'الفرق بين النوعين', p: ['حفريات جسم الكائن تحفظ جزءًا من الكائن نفسه، أما حفريات الأثر فتحفظ أثر نشاطه، لا جسمه.'] }],
      figs: [['science-3-0-20.jpg', 'شكل (٤): حفريات الأثر — ص٨٧']] },
    { key: 'mold', n: 5, title: 'حفريات الطابع والقالب', tag: 'ص٨٧',
      lead: 'النوع الثالث: حفريات الطابع والقالب (ص٨٧).',
      cards: [{ h: 'الطابع', p: ['انطباع الشكل الخارجي للكائن في الصخور (شكل ٥).'] }, { h: 'القالب', p: ['يمثل الشكل التجويف الداخلي لهيكل الكائن، ويتكون نتيجة ملء تجويفه بمحاليل معادن، مثل السيليكا أو الكالسيت، أو رواسب الرمل والطين التي تتماسك مع الزمن (شكل ٦).'] }, { h: 'المثال', p: ['طابع وقالب الأمونيت.'] }],
      figs: [['science-3-0-03.jpg', 'شكل (٥): حفرية طابع — ص٨٧'], ['science-3-0-04.jpg', 'شكل (٦): حفرية قالب — ص٨٧']] },
    { key: 'petrified', n: 6, title: 'الحفريات المتحجرة', tag: 'ص٨٧',
      lead: 'النوع الرابع: الحفريات المتحجرة. مع دفن الكائن في الرواسب لملايين السنين، قد تحل بعض المعادن مثل السيليكا أو كربونات الكالسيوم تدريجيًا محل المواد العضوية في أنسجته، وينتج عن ذلك تحول بقايا الكائن إلى حفرية متحجرة صلبة (شكل ٧، ص٨٧).',
      cards: [{ h: 'المثال', p: ['الغابة المتحجرة التي تقع بمحافظة القاهرة.'] }],
      figs: [['science-3-0-05.jpg', 'شكل (٧): حفرية متحجرة (جذوع الأشجار) — ص٨٧']] },
    { key: 'activity2', n: 7, title: 'نشاط ٢: تصميم نموذج حفرية', tag: 'ص٨٨',
      lead: 'نشاط ٢: تصميم نموذج لحفرية — المواد والخطوات زي ما هي في الكتاب (شكل ٨، ص٨٨).',
      cards: [{ h: 'المواد والأدوات', li: ['جبس.', 'لوح من البلاستيك.', 'صلصال (أو طين).', 'نظارة واقية.', 'قوقعة بحرية.', 'ماء.'] }, { h: 'الخطوات', li: ['١ افرِد كتلة من الصلصال على لوح البلاستيك.', '٢ اضغط وجه القوقعة في الصلصال حتى تغرس إلى نصف عمقها تقريبًا.', '٣ انزع القوقعة من الصلصال بحرص حتى تحافظ على الأثر الذي أحدثته القوقعة.', '٤ اترك الصلصال في الهواء حتى يجف تمامًا، أو اعرضه لحرارة الشمس لتسريع عملية الجفاف. لديك الآن نموذج (A) لحفرية.', '٥ اصنع خليطًا متوسط القوام من الجبس (كمية الماء نصف كمية الجبس)، واسكب الخليط في فراغ كتلة الصلصال الذي أحدثته القوقعة حتى يمتلئ (شكل ٨)، ثم انتظر من ١٥ إلى ٢٠ دقيقة حتى يتصلّب.', '٦ انزع قالب الجبس بحرص من الصلصال بعد تصلّبه الكامل. لديك الآن نموذج (B) للحفرية.'] }, { h: 'أسئلة النشاط', li: ['(١) أي نوع من الحفريات يمثله النموذج (A)؟ والنموذج (B)؟', '(٢) هل يمكنك صنع نماذج أخرى لأشكال من الحفريات؟', '(٣) ما الأدوات والمواد الأخرى التي يمكنك استخدامها؟'] }, { h: 'مشروع: معرض الحفريات', p: ['تعاون مع زملائك في إقامة «معرض» للحفريات لعرض نماذج الحفريات التي قمتم بصنعها (ص٨٨).'] }],
      figs: [['science-3-0-06.jpg', 'شكل (٨): صنع نموذج لحفرية — ص٨٨']] },
    { key: 'check1', n: 8, title: 'قيم فهمك + المتحف الجيولوجي', tag: 'ص٨٩',
      lead: 'قيم فهمك: من الشكل (٩) أجب — (١) ما نوع الحفرية؟ (٢) كيف تكونت هذه الحفرية؟ (ص٨٩).',
      cards: [{ h: 'الإجابة', li: ['النوع: حفرية جسم الكائن — حشرة كاملة محفوظة في الكهرمان.', 'التكوّن: الكهرمان مادة نتجت عن تصلب الراتنج الذي تفرزه بعض الأشجار، فحفظ الكائن كاملًا في وسط يحميه من التحلل (ص٨٦ · ص٨٩).'] }, { h: 'معلومة إثرائية: المتحف الجيولوجي بالقاهرة', p: ['يحتوي المتحف الجيولوجي المصري على عينات مختلفة من الصخور بأنواعها: النارية، والمتحولة، والرسوبية، وحفريات لكائنات حيوانية ونباتية كانت تعيش في العصور الجيولوجية المختلفة. ومن المعروضات المميزة هيكل عظمي كامل لحوت قديم، كما يحتوي عينة من صخور القمر، ونيزكًا قادمًا من المريخ، ويُعد واحدًا من النيازك النادرة على مستوى العالم (شكل ١٠، ص٨٩).'] }],
      figs: [['science-3-0-07.jpg', 'شكل (٩): حفرية محفوظة في الكهرمان — ص٨٩'], ['science-3-0-08.jpg', 'شكل (١٠): المتحف الجيولوجي بالقاهرة — ص٨٩']] },
    { key: 'record', n: 9, title: 'السجل الحفري وأهميته (١)', tag: 'ص٨٩',
      lead: 'يُقصد بالسجل الحفري جميع الحفريات التي كانت محفوظة طبيعيًا في طبقات الصخور، أو في أوساط أخرى مثل الجليد أو القار أو الكهرمان وتم اكتشافها (ص٨٩).',
      cards: [{ h: 'أهميته (١): تتبع ظهور وتطور الحياة', p: ['دراسة الحفريات الموجودة في تتابع صخري لم يتعرض للتشوه تساعد على تتبع ظهور وتطور الكائنات الحية على الأرض، لأن الطبقات العميقة في هذا التتابع الصخري تكون أقدم من الطبقات السطحية (شكل ١١، ص٨٩).'] }, { h: 'المثال', p: ['وجود حفريات للحيوانات اللافقارية في طبقات صخرية أعمق من الطبقات التي تحتوي حفريات للحيوانات الفقارية يدل على أن معظم اللافقاريات ظهرت قبل الفقاريات.'] }],
      figs: [['science-3-0-21.jpg', 'شكل (١١): السجل الحفري يساعد في تتبع تطور الحياة — ص٨٩']] },
    { key: 'extinction', n: 10, title: 'أهميته (٢): الانقراض الجماعي', tag: 'ص٩٠',
      lead: 'أدت دراسة السجل الحفري إلى اكتشاف حدوث انقراضات جماعية في فترات معينة اختفت خلالها أعداد كبيرة من الكائنات في وقت قصير نسبيًا (ص٩٠).',
      cards: [{ h: 'المثال', p: ['الانقراض الجماعي الذي حدث منذ نحو ٦٦ مليون سنة، اختفى خلاله أكثر من ٧٥٪ تقريبًا من أنواع الكائنات الحية الموجودة حينها، ومن بينها معظم أنواع الديناصورات (شكل ١٢).'] }, { h: 'الأسباب المحتملة', li: ['حدوث كوارث كونية مثل سقوط النيزك.', 'حدوث تغيرات مناخية حادة، وتغير نسب مكونات الغلاف الجوي.', 'حدوث نشاط بركاني هائل.', 'تغير مستوى البحار وتشكّل القارات.'] }],
      figs: [['science-3-0-09.jpg', 'شكل (١٢): الانقراض الجماعي — ص٩٠']] },
    { key: 'relations', n: 11, title: 'أهميته (٣): الروابط التطورية', tag: 'ص٩٠',
      lead: 'يتكامل علم الحفريات مع علمي التشريح والوراثة في معرفة الروابط التي تجمع الكائنات التي عاشت في الأزمنة القديمة وتلك التي تعيش حاليًا، ويوضح هذا التكامل كيف تفرعت الأنواع من أسلاف مشتركة عبر الزمن (ص٩٠).',
      cards: [{ h: 'المثال', p: ['يُعد الفيل الآسيوي هو الأقرب صلة بحيوان الماموث المنقرض (شكل ١٣)، حيث يشتركان في سلف عاش في الأزمنة القديمة.'] }],
      figs: [['science-3-0-22.jpg', 'شكل (١٣): الروابط التطورية بين الفيل الآسيوي والماموث — ص٩٠']] },
    { key: 'environments', n: 12, title: 'أهميته (٤): ظروف البيئات القديمة', tag: 'ص٩٠',
      lead: 'يساعد السجل الحفري في رسم صورة دقيقة لتطور المناخ والنظم البيئية على الأرض (ص٩٠).',
      cards: [{ h: 'المثال', li: ['يدل وجود حفريات لهياكل حيتان بدائية في وادي الحيتان بالفيوم (شكل ١٤) على أن المنطقة كانت مغطاة بمياه بحر قديم.', 'يدل وجود الغابة المتحجرة في القاهرة (شكل ١٥) على أن المنطقة قديمًا كانت غابة رطبة، وأن المناخ في تلك المنطقة تغير من رطب إلى جاف حاليًا.'] }],
      figs: [['science-3-0-11.jpg', 'شكل (١٤): وادي الحيتان — ص٩٠'], ['science-3-0-12.jpg', 'شكل (١٥): الغابة المتحجرة — ص٩٠']] },
    { key: 'diversity', n: 13, title: 'أسباب تنوع أشكال الحياة عبر الزمن', tag: 'ص٩١',
      lead: 'يقدم العلماء بعض التفسيرات لتنوع الكائنات الحية وظهور أنواع جديدة منها عبر الأزمنة الجيولوجية (شكل ١٦، ص٩١).',
      cards: [{ h: 'العوامل', li: ['التكيف مع بيئات جديدة ومختلفة مثل أعماق البحار، والغابات، والصحارى، حيث أدى إلى تطور أنواع مختلفة من الكائنات، كل نوع مع ظروف بيئته الخاصة.', 'تطور الكائنات الحية بواسطة الانتخاب الطبيعي، الذي قد يكون تدريجيًا على مدى زمني طويل أو سريعًا نسبيًا في بعض الحالات.', 'الطفرات الجينية المتراكمة في فصيلة معينة من الكائنات.', 'الانعزال الجغرافي: انفصال مجموعة من الكائنات عن باقي أفراد نوعها بسبب حاجز طبيعي، مثل سلسلة جبال، أو نهر واسع، أو وادٍ عميق، وقد يؤدي مع الوقت إلى ظهور أنواع مختلفة من النوع الواحد (شكل ١٩).'] }, { h: 'مخطط شكل (١٩)', li: ['١ انقطاع التدفق الجيني: يتوقف التزاوج بين المجموعتين، ويتوقف انتقال الجينات بينهما.', '٢ تراكم الطفرات المستقلة: تظهر طفرات جينية مختلفة، وتتطور كل مجموعة بشكل مستقل.', '٣ الانتخاب الطبيعي والتكيف: يحافظ الانتخاب الطبيعي على الصفات المناسبة، وتتكيف كل مجموعة مع بيئتها.', '٤ الوصول لنوع جديد: تزداد الاختلافات مع الوقت لدرجة أن التزاوج بين المجموعتين قد يصبح مستحيلًا.'] }],
      figs: [['science-3-0-13.jpg', 'شكل (١٦): تنوع أشكال الحياة — ص٩١'], ['science-3-0-14.jpg', 'شكل (١٧): زواحف بحرية منقرضة — ص٩١'], ['science-3-0-15.jpg', 'شكل (١٨): الانعزال الجغرافي — ص٩١'], ['science-3-0-23.jpg', 'شكل (١٩): الانعزال الجغرافي وتنوع أشكال الحياة عبر الزمن — ص٩١']] },
    { key: 'anatomy', n: 14, title: 'المقارنة التشريحية: المتماثلة والمتناظرة', tag: 'ص٩٢–٩٣',
      lead: 'دراسة أوجه الشبه والاختلاف في تركيب أجسام الكائنات الحية المختلفة، أو ما يسمى التشريح المقارن، تساعد العلماء في استنتاج العلاقات التطورية بين الكائنات (ص٩٢).',
      cards: [{ h: 'نشاط ٣: قارن واستنتج', p: ['الشكل (٢٠) يوضح الصفات التشريحية للأطراف الأمامية في الإنسان، والخفاش، والحوت. (١) ما أوجه التشابه بين هذه الأطراف من حيث التركيب العام؟ (٢) هل تؤدي هذه الأطراف في هذه الكائنات نفس الوظيفة؟ (ص٩٢).'] }, { h: 'التراكيب المتماثلة', p: ['تتشابه أعضاء بعض الكائنات في البناء والتركيب الأساسي، وتُعرف بالتراكيب المتماثلة، وقد تختلف وظيفة هذه التراكيب من كائن لآخر نظرًا لتكيف كل منها مع بيئة ونمط حياة مختلف (ص٩٢).'] }, { h: 'المثال', p: ['التشابه في البناء العام للعظام بين ذراع الإنسان، وجناح الخفاش، وزعنفة الحوت (شكل ٢٠) يُعد من الأدلة التي تساعد العلماء على تصنيف هذه الكائنات ضمن طائفة الثدييات، رغم اختلاف وظائف هذه التراكيب.'] }, { h: 'التراكيب المتناظرة', p: ['قد تتشابه بعض التراكيب بين الكائنات في الوظيفة وليس في التركيب، وتُسمى التراكيب المتناظرة، مثل وجود الجناح في كل من التيروصور (زاحف منقرض)، والخفاش (حيوان ثديي)، والفراشة (حشرة) (شكل ٢١).'] }, { h: 'تفاصيل الجناح (شكل ٢٢)', li: ['جناح التيروصور يعتمد على إصبع واحد يدعم الغشاء الجلدي.', 'جناح الخفاش تدعمه أربع أصابع طويلة متباعدة تشبه أضلاع المظلة.', 'وفي الحشرات، يكون الجناح امتدادًا للهيكل الخارجي للجسم، ولا يوجد به عظام أو عضلات، ويعتمد في حركته على عضلات الصدر.'] }],
      figs: [['science-3-0-16.jpg', 'شكل (٢٠): الأطراف الأمامية في الإنسان والخفاش والحوت — ص٩٢–٩٣'], ['science-3-0-17.jpg', 'شكل (٢١): الجناح في التيروصور والخفاش والفراشة — ص٩٢–٩٣'], ['science-3-0-24.jpg', 'شكل (٢٢): التركيب الداخلي للجناح في التيروصور والخفاش والفراشة — ص٩٢–٩٣']] },
    { key: 'importance', n: 15, title: 'أهمية المقارنة التشريحية والحفريات الانتقالية', tag: 'ص٩٣',
      lead: 'المقارنة التشريحية للجناح في تلك الكائنات تثبت أن وجود الجناح لا يدل على وجود جذر تطوري مشترك بينها، وإنما يشير إلى تكيفها مع بيئات متشابهة (ص٩٣).',
      cards: [{ h: 'أهمية المقارنة التشريحية', li: ['تحديد الأسلاف المشتركة: كلما زادت أوجه التشابه في التراكيب الداخلية بين نوعين من الكائنات، دل ذلك على قرب الصلة التطورية بينهما.', 'فهم مسار تطور الأعضاء: تساعد المقارنة التشريحية على تتبع كيفية تطور الأعضاء والتراكيب الجسمية عبر الزمن، مثل تحول عظام الفك في الزواحف إلى عظام الأذن الوسطى في الثدييات.', 'إعادة بناء شكل الكائنات المنقرضة: بالاستعانة بالهياكل العظمية للكائن المنقرض، ومقارنتها بالكائنات الحية الحديثة، يمكن تصور شكلها الذي كانت عليه وقت وجودها على الأرض.'] }, { h: 'المثال', p: ['إعادة بناء شكل الأركيوبتركس المنقرض منذ ١٥٠ مليون سنة (شكل ٢٤).'] }, { h: 'التكامل مع علوم الحياة: الحفريات الانتقالية', p: ['تظهر حفرية الأركيوبتركس (⁦Archaeopteryx⁩) تراكيب تشريحية مشتركة بين الزواحف والطيور، مما يدعم فرضية التدرج التطوري بينها. على سبيل المثال: لديه أسنان وذيل عظمي مثل الزواحف، وأجنحة مغطاة بالريش كما في الطيور (شكل ٢٣).'] }],
      figs: [['science-3-0-18.jpg', 'شكل (٢٣): الثيروبودا المنقرض — ص٩٣'], ['science-3-0-25.jpg', 'شكل (٢٤): الأركيوبتركس المنقرض — ص٩٣']] },
    { key: 'review', n: 16, title: 'أسئلة تقييم الدرس الأول', tag: 'ص٩٤',
      lead: 'أسئلة تقييم الدرس الأول من الكتاب (ص٩٤). جرّب تحلها الأول، وبعدها قارن بالإجابة.',
      cards: [{ h: '١ اختر الإجابة الصحيحة', li: ['(١) ما المقصود بالحفريات؟ ← بقايا محفوظة لكائنات عاشت في الماضي السحيق.', '(٢) أي مما يلي يُعد مثالًا على التراكيب المتماثلة؟ ← زعنفة الحوت وذراع الإنسان.', '(٣) ماذا نستنتج من تشريح الجناحين لنوعين من الكائنات الطائرة، أحدهما مدعوم بعظام، والآخر يمثل امتدادًا للهيكل الخارجي؟ ← لا يوجد أصل مشترك قريب بينهما.', '(٤) أي نوع من الحفريات التالية يُعد اختيارًا أفضل للحصول على عينة سليمة من أنسجة رخوة لكائن منقرض؟ ← حفرية محفوظة في الكهرمان.', '(٥) أي العوامل التالية قد يؤدي إلى الانقراض الجماعي لبعض الكائنات؟ ← التغيرات البيئية الحادة.'] }, { h: '٢ ما المقصود بكل من', li: ['السجل الحفري: جميع الحفريات المحفوظة طبيعيًا في طبقات الصخور أو الجليد أو القار أو الكهرمان وتم اكتشافها.', 'التراكيب المتماثلة: أعضاء تتشابه في البناء والتركيب الأساسي بين كائنات مختلفة.'] }, { h: '٣ علل لما يأتي', li: ['تقدّم بعض الحفريات دليلًا على تطور الكائنات الحية: لأنها تدل على كائنات عاشت في أزمنة مختلفة، ودراسة تتابعها توضح ظهور الحياة وتطورها.', 'من النادر تكوّن حفرية للكائنات الرخوة: لأنها تتحلل سريعًا بعد الموت ما لم تُدفن بسرعة في وسط يحميها من التحلل.', 'يُعد تشابه تركيب الطرف الأمامي للحوت والإنسان دليلًا على وجود أصل مشترك بينهما: لأنهما يشتركان في البناء والتركيب الأساسي (تراكيب متماثلة).'] }, { h: '٤ قارن بين', li: ['الطابع والقالب: الطابع انطباع الشكل الخارجي للكائن في الصخور، والقالب يمثل التجويف الداخلي لهيكله.', 'التراكيب المتماثلة والمتناظرة: المتماثلة تتشابه في التركيب وتختلف في الوظيفة، والمتناظرة تتشابه في الوظيفة وتختلف في التركيب.'] }, { h: '٥ اذكر فوائد المقارنة التشريحية', li: ['تحديد الأسلاف المشتركة.', 'فهم مسار تطور الأعضاء.', 'إعادة بناء شكل الكائنات المنقرضة.'] }, { h: '٦ حفرية بصفات زواحف وصفات طيور', li: ['(١) ما نوع هذا الحفرية؟ ← حفرية انتقالية (الأركيوبتركس).', '(٢) ما الذي يدل عليه اكتشافها؟ ← يدعم فرضية التدرج التطوري بين الزواحف والطيور.', '(٣) اذكر مثالًا آخر للحفريات الانتقالية. ← حفريات الحيتان البدائية في وادي الحيتان.'] }, { h: '٧ استنتج', p: ['وجود غابة متحجرة في منطقة صحراوية جافة يدل على أن المناخ في تلك المنطقة تغير من رطب (غابة) إلى جاف عبر العصور.'] }, { h: '٨ مقالي', li: ['(١) اذكر سببين من أسباب تنوع أشكال الحياة عبر الأزمنة الجيولوجية: التكيف مع بيئات جديدة، والانعزال الجغرافي (ومعه الطفرات الجينية والانتخاب الطبيعي).', '(٢) اشرح كيف استدل العلماء على حدوث انقراضات جماعية: من السجل الحفري، باختفاء أعداد كبيرة من الكائنات في وقت قصير نسبيًا، ومنها اختفاء أكثر من ٧٥٪ من الأنواع منذ نحو ٦٦ مليون سنة.'] }],
      figs: [] }
  ];

  function buildExplain(app) {
    var E = (window.EXPLAIN || {})['science:3:0'];
    if (!E) return null;
    var s = h('section', 'azp30-sec');
    var head = h('div', 'azp30-h');
    head.appendChild(h('div', 'k', ar(18)));
    head.appendChild(h('h2', null, 'نفس الدرس بكلام أبسط'));
    head.appendChild(h('div', 'tag', 'من ⁦data-explain-science.js⁩'));
    s.appendChild(head);
    var card = h('div', 'azp30-card');
    var easy = E.easy || [];
    var shown = 0;
    function addParas(n) {
      for (var i = shown; i < Math.min(easy.length, shown + n); i++) card.appendChild(p(null, easy[i]));
      shown = Math.min(easy.length, shown + n);
    }
    addParas(5);
    if (easy.length > 5) {
      var more = h('button', 'azp30-done', 'شوف الباقي (' + ar(easy.length - 5) + ' فقرة)');
      more.type = 'button';
      more.addEventListener('click', function () {
        addParas(easy.length);
        more.parentNode.removeChild(more);
      });
      card.appendChild(more);
    }
    s.appendChild(card);
    s.appendChild(doneBtn('simple'));
    return s;
  }
  function buildLife(app) {
    var X = (window.EXAMPLES || {})['science:3:0'] || [];
    if (!X.length) return null;
    var s = h('section', 'azp30-sec');
    var head = h('div', 'azp30-h');
    head.appendChild(h('div', 'k', ar(19)));
    head.appendChild(h('h2', null, 'من الحياة'));
    head.appendChild(h('div', 'tag', 'أمثلة من يوم الطالبة'));
    s.appendChild(head);
    var card = h('div', 'azp30-card');
    var ul = h('ul');
    X.forEach(function (t) { ul.appendChild(h('li', null, t)); });
    card.appendChild(ul);
    s.appendChild(card);
    s.appendChild(doneBtn('life'));
    return s;
  }
  function buildLab(app) {
    var s = h('section', 'azp30-sec');
    var head = h('div', 'azp30-h');
    head.appendChild(h('div', 'k', ar(19)));
    head.appendChild(h('h2', null, 'التفاعل والخطوات'));
    head.appendChild(h('div', 'tag', 'ص٨٥–٩٤'));
    s.appendChild(head);
    s.appendChild(p('azp30-lead', 'ودجت الدرس التفاعلي شغال هنا مباشرة: الحفريات وأنواعها وطبقات السجل الحفري.'));
    var labWrap = h('div', 'azp30-wbox');
    var wbar = h('div', 'azp30-wbar');
    wbar.appendChild(h('span', 'wt', 'الودجت'));
    wbar.appendChild(h('span', 'ws', 'ودجت'));
    labWrap.appendChild(wbar);
    var w2 = h('div', 'azp30-wbody2');
    w2.setAttribute('data-science-widget', 'widget-science-3-0');
    labWrap.appendChild(w2);
    s.appendChild(labWrap);
    s.appendChild(doneBtn('lab'));
    return s;
  }

  /* عزل المعادلات اللاتينية: أي مقطع لاتيني/أرقام جوه نص عربي بيتلفّ في LRI/PDI
     عشان ما يتقلبش على الشاشة في سياق RTL (زي I = V ÷ R). */
  var ISO_RE = /([A-Za-z][A-Za-z0-9]*(?:[ \u00A0]*(?:[=÷×+\-\/<>≈≠])[ \u00A0]*[A-Za-z0-9٠-٩]+)+)/g;
  var ISO_NUM = /([٠-٩]+(?:[ \u00A0]*[×÷+\-=\/][ \u00A0]*[٠-٩]+)+)/g;
  function isoMath(root) {
    if (!root) return;
    var w = document.createTreeWalker(root, 4, null, false), nodes = [], n;
    while ((n = w.nextNode())) nodes.push(n);
    for (var i = 0; i < nodes.length; i++) {
      var t = nodes[i], v = t.nodeValue;
      if (!v || v.indexOf('\u2066') !== -1) continue;
      var nv = v.replace(ISO_NUM, '\u2066$1\u2069').replace(ISO_RE, '\u2066$1\u2069');
      if (nv !== v) t.nodeValue = nv;
    }
  }

  var STATE = null;
  function paintProg() {
    var total = KEYS.length, n = 0;
    for (var i = 0; i < KEYS.length; i++) if (STATE.done[KEYS[i]]) n++;
    var pct = Math.round(n / total * 100);
    var fill = document.getElementById('azp30-fill'), num = document.getElementById('azp30-num');
    if (fill) fill.style.width = pct + '%';
    if (num) num.textContent = ar(pct) + '٪';
    var bs = document.querySelectorAll('[data-azp30-done]');
    for (var j = 0; j < bs.length; j++) {
      var k = bs[j].getAttribute('data-azp30-done');
      if (STATE.done[k]) { bs[j].className = 'azp30-done on'; bs[j].textContent = '✔ خلصته'; }
    }
  }
  function doneBtn(key) {
    var b = h('button', 'azp30-done', 'خلصت الجزء ده');
    b.type = 'button';
    b.setAttribute('data-azp30-done', key);
    b.addEventListener('click', function () {
      STATE.done[key] = 1; save(STATE); paintProg();
    });
    return b;
  }

  function mount(root) {
    if (!root) return;
    if (!document.getElementById('azp30-css')) {
      var st = document.createElement('style'); st.id = 'azp30-css'; st.textContent = CSS;
      document.head.appendChild(st);
    }
    STATE = load();
    root.innerHTML = '';
    var app = h('div', 'azp30');

    /* الغلاف */
    var hero = h('div', 'azp30-hero');
    var kick = h('div', 'azp30-kick');
    kick.appendChild(h('span', 'dot'));
    kick.appendChild(h('span', null, 'الوحدة الرابعة — تاريخ كوكب الأرض'));
    kick.appendChild(h('span', null, '·'));
    kick.appendChild(h('span', null, 'الدرس الأول'));
    hero.appendChild(kick);
    var h1 = h('h1');
    h1.appendChild(document.createTextNode('السجل '));
    h1.appendChild(h('em', null, 'الحفري'));
    hero.appendChild(h1);
    hero.appendChild(p('sub', 'من أنواع الحفريات وأوساط التحفر، للسجل الحفري وأهميته والانقراض الجماعي، لتنوع أشكال الحياة والمقارنة التشريحية والحفريات الانتقالية.'));
    var meta = h('div', 'azp30-meta');
    ['الكتاب ص٨٥–٩٤', 'أنواع الحفريات', 'السجل الحفري', 'الانقراض الجماعي', 'المقارنة التشريحية'].forEach(function (t) { meta.appendChild(h('span', null, t)); });
    hero.appendChild(meta);
    var goals = h('div', 'azp30-goals');
[
      ['١', 'يشرح مفهوم الحفريات، وكيفية تكوّنها.'],
      ['٢', 'يميز بين أنواع الحفريات المختلفة مع ذكر مثال لكل نوع.'],
      ['٣', 'يشرح مفهوم السجل الحفري ودوره في توثيق تاريخ الحياة على الأرض.'],
      ['٤', 'يفسر أسباب انقراض بعض أنواع الكائنات الحية وتغير أشكال الحياة عبر الزمن الجيولوجي.'],
      ['٥', 'يفسر أسباب ظهور أنواع جديدة من الكائنات الحية عبر العصور الجيولوجية.'],
      ['٦', 'يستنتج العلاقات التطورية بين الكائنات المنقرضة والحديثة من خلال المقارنة التشريحية وتحديد أوجه التشابه والاختلاف بينها.']
    ].forEach(function (g) {
      var d = h('div', 'azp30-goal');
      d.appendChild(h('b', null, g[0]));
      d.appendChild(h('span', null, g[1]));
      goals.appendChild(d);
    });
    hero.appendChild(goals);
    app.appendChild(hero);

    /* شريط التقدّم */
    var prog = h('div', 'azp30-prog');
    prog.appendChild(h('span', null, 'خطواتك'));
    var bar = h('div', 'bar'); var fill = h('i'); fill.id = 'azp30-fill'; bar.appendChild(fill);
    prog.appendChild(bar);
    var num = h('span', 'num', '٠٪'); num.id = 'azp30-num';
    prog.appendChild(num);
    app.appendChild(prog);

    /* الأجزاء */
    SECS.forEach(function (S) {
      var sec = h('section', 'azp30-sec');
      var head = h('div', 'azp30-h');
      head.appendChild(h('div', 'k', ar(S.n)));
      head.appendChild(h('h2', null, S.title));
      head.appendChild(h('div', 'tag', S.tag));
      sec.appendChild(head);
      sec.appendChild(p('azp30-lead', S.lead));
      (S.cards || []).forEach(function (c) {
        var card = h('div', 'azp30-card');
        if (c.h) card.appendChild(h('h3', null, c.h));
        if (c.p) c.p.forEach(function (t) { card.appendChild(p(null, t)); });
        if (c.li) { var ul = h('ul'); c.li.forEach(function (t) { ul.appendChild(h('li', null, t)); }); card.appendChild(ul); }
        sec.appendChild(card);
      });
      (S.figs || []).forEach(function (f) {
        var fig = h('figure', 'azp30-fig');
        var img = document.createElement('img');
        img.src = FIG + f[0]; img.alt = f[1]; img.loading = 'lazy';
        fig.appendChild(img);
        var capTxt = String(f[1]).replace(/^شكل\s*\([٠-٩0-9]+\)\s*:\s*/, '');
        fig.appendChild(h('figcaption', null, capTxt + ' — الكتاب ' + S.tag));
        sec.appendChild(fig);
      });
      sec.setAttribute('data-azp30-sec', S.key);
      sec.appendChild(doneBtn(S.key));
      app.appendChild(sec);
    });

    var ex = buildExplain(app); if (ex) app.appendChild(ex);
    var lf = buildLife(app); if (lf) app.appendChild(lf);
    var lb = buildLab(app); if (lb) app.appendChild(lb);

    /* أزرار: أسئلة الدرس + المعمل */
    var acts = h('div', 'azp30-acts');
    var qb = h('button', 'azp30-btn', 'أسئلة الدرس في البنك');
    qb.type = 'button';
    qb.addEventListener('click', function () {
      try {
        if (window.APP && typeof window.APP.startSession === 'function') { window.APP.startSession('science', 'practice'); return; }
      } catch (e) { }
      try { window.location.hash = 'practice:science'; } catch (e2) { }
    });
    acts.appendChild(qb);
    var lb2 = h('button', 'azp30-btn ghost', 'روح للمعمل');
    lb2.type = 'button';
    lb2.addEventListener('click', function () {
      var el = document.getElementById('azp30-lab-anchor');
      if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    acts.appendChild(lb2);
    app.appendChild(acts);
    app.appendChild(p('azp30-src', 'المصدر: كتاب العلوم «اكتشف وتعلم» — الصف الثالث الإعدادي — الترم الأول 2026/2027 — وزارة التربية والتعليم، ص٨٥–٩٤. صفحة الكتاب = صفحة PDF − ٧.'));

    /* عزل المعادلات في نص الصفحة، وفي المعمل/الودجت بعد التركيب (وبعد أي تحديث) */
    try { isoMath(app); } catch (eI) { }
    root.appendChild(app);

    /* المعمل والودجت يتركّبوا بعد ما العناصر تبقى في الصفحة */
    var anchor = document.createElement('div');
    anchor.id = 'azp30-lab-anchor';
    app.insertBefore(anchor, acts);
    try {
      [].forEach(function (lid) {
        var L2 = NS.labs && NS.labs[lid];
        if (!L2) return;
        var nodes = document.querySelectorAll('[data-science-lab="' + lid + '"]');
        for (var i = 0; i < nodes.length; i++) { try { L2.mount(nodes[i]); } catch (e) { } }
      });
      var wg = NS.widgets['widget-science-3-0'];
      if (wg) {
        var wn = document.querySelectorAll('[data-science-widget="widget-science-3-0"]');
        for (var j = 0; j < wn.length; j++) { try { wg.mount(wn[j]); } catch (e2) { } }
      }
      var boxes = app.querySelectorAll('[data-science-lab],[data-science-widget]');
      for (var b = 0; b < boxes.length; b++) {
        (function (box) {
          try {
            isoMath(box);
            var mo = new MutationObserver(function () { isoMath(box); });
            mo.observe(box, { childList: true, subtree: true, characterData: true });
          } catch (eM) { }
        })(boxes[b]);
      }
    } catch (e3) { }

    paintProg();

    /* آخر مكان وقفت فيه: بيتسجل بالمعنى (مفتاح الجزء) مش بترتيب المصفوفة */
    try {
      if (window.IntersectionObserver) {
        var io = new window.IntersectionObserver(function (ents) {
          for (var i = 0; i < ents.length; i++) {
            if (!ents[i].isIntersecting) continue;
            var k = ents[i].target.getAttribute('data-azp30-sec');
            if (k && STATE.pos !== k) { STATE.pos = k; save(STATE); }
          }
        }, { rootMargin: '-30% 0px -60% 0px' });
        var all = document.querySelectorAll('[data-azp30-sec]');
        for (var m = 0; m < all.length; m++) io.observe(all[m]);
      }
    } catch (e4) { }
    if (STATE.pos) {
      var back = document.querySelector('[data-azp30-sec="' + STATE.pos + '"]');
      if (back && back.scrollIntoView) {
        try { back.scrollIntoView({ behavior: 'auto', block: 'start' }); } catch (e5) { }
      }
    }
  }

  NS.widgets[ID] = { id: ID, title: 'الدرس الأول — السجل الحفري', mount: mount };
  NS.labs['lesson-u4-l0'] = NS.widgets[ID];
  NS.lessons = NS.lessons || {};
  NS.lessons['science:3:0'] = { widget: ID, title: 'السجل الحفري', pages: 'ص٨٥–٩٤' };

  function auto() {
    var nodes = document.querySelectorAll('[data-science-widget="' + ID + '"]');
    for (var i = 0; i < nodes.length; i++) mount(nodes[i]);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto);
  else auto();
})();
