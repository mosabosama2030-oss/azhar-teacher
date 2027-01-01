/* =====================================================================
   lesson-u2l3.js — صفحة الدرس الثالث: القوى الكهربية والمغناطيسية
   الوحدة الثانية — العلوم «اكتشف وتعلم» — الصف الثالث الإعدادي الأزهري
   الترم الأول 2026/2027 — الكتاب ص٥٤–٦٣ (صفحة الكتاب = صفحة PDF − ٧)

   ملف مستقل: لا مكتبات خارجية ولا شبكة، ولا يلمس أي ملف من ملفات المحرك.
   الاستخدام:
     <script src="lesson-u2l3.js"></script>
     <div data-science-widget="lesson-u2-l3"></div>
   أو: AzharScience.widgets['lesson-u2-l3'].mount(el)

   كل نص علمي هنا من الكتاب نفسه (ص٥٤–٦٣). الشرح المبسّط والأمثلة بتتقرا من
   data-explain-science.js وdata-examples-science.js وقت العرض، مش مكتوبة هنا.
   ===================================================================== */
(function () {
  'use strict';
  var NS = (window.AzharScience = window.AzharScience || { labs: {}, widgets: {} });
  if (!NS.widgets) NS.widgets = {};
  if (!NS.labs) NS.labs = {};
  var ID = 'lesson-u2-l3';
  var LS = 'azhar.u2l3.v2';          /* v2: مفتاح جديد، فتقدّم النسخة القديمة ما يتلخبطش */
  var FIG = 'assets/figures/science/';

  function h(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function p(cls, txt) { return h('p', cls, txt); }
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
  function L(txt) { var s = h('span', 'azp12-ltr', txt); return s; }

  /* ---------------- التقدّم: مفاتيح ثابتة بالمعنى، مش بترتيب المصفوفة ---------------- */
  var KEYS = ['oersted', 'field', 'electromagnet', 'strength', 'core', 'apps', 'force', 'motor', 'torque', 'energy', 'generator', 'ac', 'simple', 'life', 'lab', 'quiz'];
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
    '.azp12{font-family:"Segoe UI",Tahoma,"Noto Naskh Arabic",serif;direction:rtl;color:#12211b;max-width:860px;margin:0 auto;}',
    '.azp12 *{box-sizing:border-box;}',
    '.azp12-hero{background:linear-gradient(160deg,#0c3a2d,#15523f);color:#f6f1e2;border-radius:22px;padding:20px 20px 18px;}',
    '.azp12-kick{display:flex;gap:8px;align-items:center;font-size:11.5px;color:#cfe6da;flex-wrap:wrap;}',
    '.azp12-kick .dot{width:7px;height:7px;border-radius:50%;background:#c8a53c;display:inline-block;}',
    '.azp12-hero h1{margin:8px 0 6px;font-size:24px;line-height:1.45;color:#fff;}',
    '.azp12-hero h1 em{color:#efdca6;font-style:normal;}',
    '.azp12-hero .sub{font-size:13px;line-height:1.95;color:#dcefe4;margin:0;}',
    '.azp12-meta{display:flex;gap:6px;flex-wrap:wrap;margin-top:12px;}',
    '.azp12-meta span{background:rgba(255,255,255,.1);border:1px solid rgba(239,220,166,.28);color:#efdca6;',
    'font-size:11px;padding:4px 9px;border-radius:999px;}',
    '.azp12-goals{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-top:12px;}',
    '.azp12-goal{background:rgba(255,255,255,.07);border:1px solid rgba(239,220,166,.18);border-radius:12px;padding:8px 10px;display:flex;gap:8px;font-size:12px;line-height:1.7;}',
    '.azp12-goal b{color:#efdca6;flex:0 0 auto;}',
    '.azp12-prog{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:10px;background:#fff;border:1px solid #e6e1d3;',
    'border-radius:14px;padding:9px 12px;margin:14px 0;font-size:12px;color:#0c3a2d;box-shadow:0 6px 18px rgba(12,58,45,.06);}',
    '.azp12-prog .bar{flex:1;height:8px;background:#eae4d6;border-radius:999px;overflow:hidden;}',
    '.azp12-prog .bar i{display:block;height:100%;background:linear-gradient(90deg,#2f7d5d,#7bc4a2);width:0;transition:width .35s;}',
    '.azp12-prog .num{font-weight:700;color:#15523f;min-width:38px;text-align:left;}',
    '.azp12-sec{background:#fff;border:1px solid #e6e1d3;border-radius:18px;padding:16px;margin-bottom:14px;}',
    '.azp12-h{display:flex;align-items:center;gap:9px;margin-bottom:6px;}',
    '.azp12-h .k{width:26px;height:26px;border-radius:9px;background:#f7f4ec;border:1px solid #e6e1d3;color:#0c3a2d;',
    'display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;flex:0 0 auto;}',
    '.azp12-h h2{margin:0;font-size:16px;color:#0c3a2d;line-height:1.5;}',
    '.azp12-h .tag{margin-inline-start:auto;font-size:11px;color:#8a8574;background:#f7f4ec;border:1px solid #e6e1d3;',
    'border-radius:999px;padding:3px 8px;flex:0 0 auto;}',
    '.azp12-lead{font-size:13px;line-height:2;color:#3a4a42;margin:6px 0 12px;}',
    '.azp12-card{background:#fcfbf7;border:1px solid #e6e1d3;border-radius:14px;padding:12px;margin-bottom:10px;}',
    '.azp12-card h3{margin:0 0 6px;font-size:13.5px;color:#15523f;}',
    '.azp12-card p,.azp12-card li{font-size:12.5px;line-height:1.95;color:#2b3a33;}',
    '.azp12-card ul{margin:6px 0 0;padding-inline-start:20px;}',
    '.azp12-fig{margin:10px 0;border:1px solid #e6e1d3;border-radius:14px;overflow:hidden;background:#f2efe6;}',
    '.azp12-fig img{width:100%;max-height:260px;object-fit:contain;display:block;}',
    '.azp12-fig figcaption{font-size:11.5px;color:#5a4a1e;background:#fdf6e3;border-top:1px solid #e6d29a;padding:7px 10px;line-height:1.7;}',
    '.azp12-note{background:#fdf6e3;border:1px solid #e6d29a;border-radius:12px;padding:9px 11px;font-size:12px;line-height:1.9;color:#5a4a1e;margin-top:8px;}',
    '.azp12-ltr{direction:ltr;unicode-bidi:isolate;display:inline-block;}',
    '.azp12-done{display:inline-flex;align-items:center;gap:6px;font-size:12px;border:1px solid #0c3a2d;background:#fff;',
    'color:#0c3a2d;border-radius:999px;padding:6px 12px;cursor:pointer;font-family:inherit;margin-top:8px;}',
    '.azp12-done.on{background:#2f7d5d;border-color:#2f7d5d;color:#fff;}',
    '.azp12-acts{display:flex;gap:8px;flex-wrap:wrap;margin:14px 0;}',
    '.azp12-btn{font-family:inherit;font-size:13px;border-radius:12px;padding:10px 16px;cursor:pointer;border:1px solid #0c3a2d;',
    'background:#0c3a2d;color:#fff;}',
    '.azp12-btn.ghost{background:#fff;color:#0c3a2d;}',
    '.azp12-mount{margin-top:10px;}',
    '.azp12-wbox{background:#fff;border:1px solid #d9d3c3;border-radius:16px;padding:10px;margin-top:10px;box-shadow:0 8px 22px rgba(12,58,45,.06);}',
    '.azp12-wbar{display:flex;align-items:center;gap:8px;margin:0 2px 10px;}',
    '.azp12-wbar .wt{font-size:12.5px;font-weight:700;color:#0c3a2d;}',
    '.azp12-wbar .ws{margin-inline-start:auto;font-size:11px;color:#8a8574;background:#f7f4ec;border:1px solid #e6e1d3;border-radius:999px;padding:2px 8px;}',
    '.azp12-wbody2{background:#fcfbf7;border:1px solid #efeade;border-radius:12px;padding:10px;margin-top:8px;}',
    '.azp12-wbody{background:#fcfbf7;border:1px solid #efeade;border-radius:12px;padding:10px;}',
    '.azp12-src{font-size:11px;color:#8a8574;margin-top:8px;line-height:1.7;}'
  ].join('');

  /* ---------------- محتوى الأجزاء (من الكتاب) ---------------- */
  var SECS = [
    { key: 'oersted', n: 1, title: 'أورستد: الكهربا بتولّد مغناطيسية', tag: 'ص٥٥',
      lead: 'العالم هانز أورستد لاحظ إن مرور تيار كهربي في سلك بينتج مجال مغناطيسي حواليه، والمجال ده بيحراف إبرة البوصلة عن اتجاهها الأصلي. دي أول خيط يربط الكهربا بالمغناطيسية.',
      cards: [{ h: 'الملاحظة', p: ['تيار في سلك ← مجال مغناطيسي حواليه ← انحراف إبرة البوصلة (ص٥٥).'] }],
      figs: [['science-1-2-02.jpg', 'شكل (٢): تجربة أورستد']] },
    { key: 'field', n: 2, title: 'المجال المغناطيسي وخطوطه', tag: 'ص٥٥',
      lead: 'المجال المغناطيسي هو المنطقة اللي حوالين المغناطيس واللي بتظهر فيها آثار قوته المغناطيسية. وخطوط المجال خطوط وهمية بتمثل اتجاه المجال وشدة قوته.',
      cards: [{ h: 'خطوط وهمية ليه؟', p: ['بترسم اتجاه المجال، وكل ما تقرب من المغناطيس تقوى القوة (ص٥٥، ٦٢).'] }],
      figs: [] },
    { key: 'electromagnet', n: 3, title: 'المغناطيس الكهربي', tag: 'ص٥٦',
      lead: 'المغناطيس الكهربي سلك نحاسي معزول ملفوف حول قلب من الحديد المطاوع. لما التيار يمر بيمغنط القلب، ولما نفتح الدائرة بيفقد مغنطته فبتقع الدبابيس اللي كان شايلها.',
      cards: [{ h: 'مكوناته', li: ['سلك نحاسي معزول ملفوف.', 'قلب من الحديد المطاوع.', 'مصدر تيار يتحكم في شدة المجال.'] }],
      figs: [['science-1-2-03.jpg', 'شكل (٣): المغناطيس الكهربي']] },
    { key: 'strength', n: 4, title: 'إيه اللي بيزوّد قوة المغناطيس الكهربي', tag: 'ص٥٧',
      lead: 'القوة بتزيد بزيادة عدد لفات الملف، وبزيادة شدة التيار المار فيه، وباستخدام الحديد المطاوع كقلب ليه. وفي تجربة الدبابيس بنقيس القوة بعدد الدبابيس اللي بيجذبها.',
      cards: [{ h: 'تلات عوامل', li: ['عدد لفات أكتر.', 'شدة تيار أعلى.', 'قلب من الحديد المطاوع.'] }],
      figs: [] },
    { key: 'core', n: 5, title: 'القلب المطاوع ومقارنة بالمغناطيس الدائم', tag: 'ص٥٦–٥٧',
      lead: 'القلب بيتصنع من الحديد المطاوع لأنه بيكتسب المغنطة ويفقدها بسهولة، وده اللي بيخلي المغناطيس الكهربي مغناطيس مؤقت. والفرق عن الدائم إن الكهربي تقدر تتحكم في قوته بشدة التيار وعدد اللفات، أما الدائم فقوته ثابتة.',
      cards: [{ h: 'مؤقت ولا دائم؟', p: ['الكهربي: تقدر تتحكم في قوته. الدائم: قوته ثابتة ما ينفعش نتحكم فيها (ص٥٦).'] }],
      figs: [] },
    { key: 'apps', n: 6, title: 'تطبيقات: الجرس الكهربائي وساحات الخردة', tag: 'ص٥٨',
      lead: 'الضغط على الزر بيغلق الدائرة فيتمغنط القلب ويجذب الشريحة المعدنية فتصطدم المطرقة بالناقوس، وفي نفس اللحظة الدائرة بتتفتح فينقطع التيار ويفقد المغناطيس مغنطته، والعملية بتتكرر بسرعة فبيطلع رنين متصل. وفي ساحات الخردة المغناطيس الكهربي بينقل قطع الحديد الثقيلة، ولما التيار يتقطع بتسقط.',
      cards: [{ h: 'الجرس خطوة بخطوة', li: ['ضغط الزر ← غلق الدائرة.', 'القلب يتمغنط ← يجذب الشريحة ← المطرقة تضرب الناقوس.', 'الدائرة تتفتح ← المغنطة تزول ← الرنين يتكرر (ص٥٨).'] }],
      figs: [['science-1-2-04.jpg', 'شكل (٤): مخطط دائرة الجرس الكهربائي'], ['science-1-2-01.jpg', 'شكل (١): آلة نقل خردة الحديد']] },
    { key: 'force', n: 7, title: 'قوة مغناطيسية على سلك', tag: 'ص٥٨',
      lead: 'السلك المستقيم اللي بيمر بيه تيار وموضوع عموديًا على اتجاه مجال مغناطيسي بيتأثر بقوة مغناطيسية في اتجاه معين، ودي ممكن تحركه. ولما السلك اتبدل بملف ابتكروا المحرك الكهربي.',
      cards: [{ h: 'من سلك لملف', p: ['سلك + تيار + مجال ← قوة تحركه. وملف بدل السلك ← دوران ← محرك (ص٥٨).'] }],
      figs: [['science-1-2-05.jpg', 'شكل (٦): القوة المغناطيسية المؤثرة على موصل مستقيم'], ['science-1-2-13.jpg', 'شكل (٥): جهاز النشاط — ساق معدنية بين قطبي مغناطيس دائم']] },
    { key: 'motor', n: 8, title: 'المحرك الكهربي', tag: 'ص٥٩',
      lead: 'المحرك بيتكوّن من ملف من سلك نحاسي معزول قابل للدوران بين قطبي مغناطيس دائم قوي على شكل حرف U، وطرفي الملف بيتصلوا بالمصدر عن طريق أسطوانة معدنية مشقوقة لنصفين معزولين عن بعضهم وفرشتين من الجرافيت.',
      cards: [{ h: 'مكوناته', li: ['ملف نحاسي معزول قابل للدوران.', 'مغناطيس دائم على شكل حرف U.', 'أسطوانة مشقوقة لنصفين وفرشتين جرافيت.'] }],
      figs: [['science-1-2-06.jpg', 'شكل (٧): المحرك المستمر']] },
    { key: 'torque', n: 9, title: 'ليه الملف بيدور؟ عزم الازدواج', tag: 'ص٥٩',
      lead: 'القوة المغناطيسية بتتولد على الضلعين الطوليين للملف، متساويتين في المقدار ومتضادتين في الاتجاه ومختلفتين في خط العمل، فينشأ عزم ازدواج بيعمل على دوران الملف.',
      cards: [{ h: 'عزم الازدواج بيزيد مع', li: ['شدة التيار في الملف.', 'عدد لفات الملف.', 'مساحة وجه الملف.', 'شدة المجال المغناطيسي.'] }],
      figs: [['science-1-2-07.jpg', 'شكل (٨): عزم الازدواج على ملف المحرك'], ['science-1-2-08.jpg', 'شكل (٩): عزم الازدواج على مقود السيارة']] },
    { key: 'energy', n: 10, title: 'المحرك بيحوّل الطاقة', tag: 'ص٦٠',
      lead: 'المحرك بيحوّل الطاقة الكهربية لطاقة حركية (ميكانيكية)، وبيستخدم في الخلاطات والمراوح والغسالات وفي السيارات والمترو. وفي المثقاب والمفك الكهربائي: سرعة منخفضة عند فك وربط المسامير لضمان الدقة، وسرعة عالية عند الثقب في الجدران لتوفير الطاقة الحركية اللازمة.',
      cards: [{ h: 'في المثقاب', p: ['سرعة منخفضة لفك وربط المسامير بدقة، وسرعة عالية للثقب لتوفير الطاقة الحركية (ص٦٠).'] }],
      figs: [] },
    { key: 'generator', n: 11, title: 'المولد والقوة الدافعة', tag: 'ص٦١–٦٢',
      lead: 'المولد بيعمل العكس: إدارة ملف بين قطبي المغناطيس بتخلي الملف يقطع خطوط المجال، فتتولد قوة دافعة كهربية بتسبب مرور تيار في الدائرة الخارجية. يعني المولد بيحوّل الطاقة الميكانيكية لكهربية.',
      cards: [{ h: 'القوة الدافعة بتزيد مع السرعة', p: ['كل ما الملف يدور أسرع، القوة الدافعة تكبر، وده اللي بيخلي مصباح الدراجة يضيء أقوى مع سرعة الإطارات (ص٦٢).'] }],
      figs: [['science-1-2-09.jpg', 'شكل (١٠): ملف يدور بين قطبي مغناطيس'], ['science-1-2-10.jpg', 'شكل (١٤): مولد التيار موحد الاتجاه']] },
    { key: 'ac', n: 12, title: 'التيار المتردد والدينامو', tag: 'ص٦٢',
      lead: 'المولدات في محطات توليد الطاقة بتنتج تيار متردد، ومزاياه إنه ينفع ينقل من المحطات لأماكن الاستهلاك دون فقد يُذكر في الطاقة الكهربية، وينفع يتحوّل لتيار مستمر. وفي تجربة تحويل محرك صغير لمولد: كل ما تدير المروحة أسرع، القوة الدافعة تزيد فبيزيد ضوء المصباح.',
      cards: [{ h: 'مزايا التيار المتردد', li: ['ينقل لمسافات طويلة دون فقد يُذكر في الطاقة.', 'ينفع يتحوّل لتيار مستمر.'] }],
      figs: [['science-1-2-11.jpg', 'شكل (١٥): دينامو الدراجة'], ['science-1-2-12.jpg', 'شكل (١٧): مولد الطوارئ']] }
  ];

  function buildExplain(app) {
    var E = (window.EXPLAIN || {})['science:1:2'];
    if (!E) return null;
    var s = h('section', 'azp12-sec');
    var head = h('div', 'azp12-h');
    head.appendChild(h('div', 'k', ar(15)));
    head.appendChild(h('h2', null, 'نفس الدرس بكلام أبسط'));
    head.appendChild(h('div', 'tag', 'من data-explain-science.js'));
    s.appendChild(head);
    var card = h('div', 'azp12-card');
    var easy = E.easy || [];
    var shown = 0;
    function addParas(n) {
      for (var i = shown; i < Math.min(easy.length, shown + n); i++) card.appendChild(p(null, easy[i]));
      shown = Math.min(easy.length, shown + n);
    }
    addParas(5);
    if (easy.length > 5) {
      var more = h('button', 'azp12-done', 'شوف الباقي (' + ar(easy.length - 5) + ' فقرة)');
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
    var X = (window.EXAMPLES || {})['science:1:2'] || [];
    if (!X.length) return null;
    var s = h('section', 'azp12-sec');
    var head = h('div', 'azp12-h');
    head.appendChild(h('div', 'k', ar(14)));
    head.appendChild(h('h2', null, 'من الحياة'));
    head.appendChild(h('div', 'tag', 'أمثلة من يوم الطالبة'));
    s.appendChild(head);
    var card = h('div', 'azp12-card');
    var ul = h('ul');
    X.forEach(function (t) { ul.appendChild(h('li', null, t)); });
    card.appendChild(ul);
    s.appendChild(card);
    s.appendChild(doneBtn('life'));
    return s;
  }
  function buildLab(app) {
    var s = h('section', 'azp12-sec');
    var head = h('div', 'azp12-h');
    head.appendChild(h('div', 'k', ar(15)));
    head.appendChild(h('h2', null, 'التفاعل والخطوات'));
    head.appendChild(h('div', 'tag', 'ص٥٤–٦٣'));
    s.appendChild(head);
    s.appendChild(p('azp12-lead', 'المعمل والودجت شغالين هنا مباشرة: تجربة أورستد بالسلك والبوصلة، والمغناطيس الكهربي باللفات والتيار والقلب المطاوع، والمحرك والمولد.'));
    var labWrap = h('div', 'azp12-wbox');
    var wbar = h('div', 'azp12-wbar');
    wbar.appendChild(h('span', 'wt', 'المعمل والودجت'));
    wbar.appendChild(h('span', 'ws', 'معمل + ودجت'));
    labWrap.appendChild(wbar);
    var w = h('div', 'azp12-wbody');
    w.setAttribute('data-science-lab', 'lab-magnetism');
    labWrap.appendChild(w);
    var w2 = h('div', 'azp12-wbody2');
    w2.setAttribute('data-science-widget', 'widget-science-1-2');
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
    var fill = document.getElementById('azp12-fill'), num = document.getElementById('azp12-num');
    if (fill) fill.style.width = pct + '%';
    if (num) num.textContent = ar(pct) + '٪';
    var bs = document.querySelectorAll('[data-azp12-done]');
    for (var j = 0; j < bs.length; j++) {
      var k = bs[j].getAttribute('data-azp12-done');
      if (STATE.done[k]) { bs[j].className = 'azp12-done on'; bs[j].textContent = '✔ خلصته'; }
    }
  }
  function doneBtn(key) {
    var b = h('button', 'azp12-done', 'خلصت الجزء ده');
    b.type = 'button';
    b.setAttribute('data-azp12-done', key);
    b.addEventListener('click', function () {
      STATE.done[key] = 1; save(STATE); paintProg();
    });
    return b;
  }

  function mount(root) {
    if (!root) return;
    if (!document.getElementById('azp12-css')) {
      var st = document.createElement('style'); st.id = 'azp12-css'; st.textContent = CSS;
      document.head.appendChild(st);
    }
    STATE = load();
    root.innerHTML = '';
    var app = h('div', 'azp12');

    /* الغلاف */
    var hero = h('div', 'azp12-hero');
    var kick = h('div', 'azp12-kick');
    kick.appendChild(h('span', 'dot'));
    kick.appendChild(h('span', null, 'الوحدة الثانية — الكهربية والمغناطيسية'));
    kick.appendChild(h('span', null, '·'));
    kick.appendChild(h('span', null, 'الدرس الثالث'));
    hero.appendChild(kick);
    var h1 = h('h1');
    h1.appendChild(document.createTextNode('القوى '));
    h1.appendChild(h('em', null, 'الكهربية والمغناطيسية'));
    hero.appendChild(h1);
    hero.appendChild(p('sub', 'من ملاحظة أورستد للمغناطيس الكهربي، ومنه للمحرك والمولد: إزاي التيار يولّد مجال مغناطيسي، وإزاي المجال بيدير ملف، وإزاي الحركة ترجّع كهربا تاني.'));
    var meta = h('div', 'azp12-meta');
    ['الكتاب ص٥٤–٦٣', 'أورستد', 'المغناطيس الكهربي', 'المحرك', 'المولد'].forEach(function (t) { meta.appendChild(h('span', null, t)); });
    hero.appendChild(meta);
    var goals = h('div', 'azp12-goals');
[
      ['١', 'يوضح تجربة أورستد والعلاقة بين التيار والمجال.'],
      ['٢', 'يصف تركيب المغناطيس الكهربي وعوامل قوته.'],
      ['٣', 'يفرّق بين المغناطيس الكهربي والدائم.'],
      ['٤', 'يشرح المحرك الكهربي وعزم الازدواج.'],
      ['٥', 'يشرح المولد والقوة الدافعة المتولدة.'],
      ['٦', 'يقارن التيار المتردد بالمستمر.']
    ].forEach(function (g) {
      var d = h('div', 'azp12-goal');
      d.appendChild(h('b', null, g[0]));
      d.appendChild(h('span', null, g[1]));
      goals.appendChild(d);
    });
    hero.appendChild(goals);
    app.appendChild(hero);

    /* شريط التقدّم */
    var prog = h('div', 'azp12-prog');
    prog.appendChild(h('span', null, 'خطواتك'));
    var bar = h('div', 'bar'); var fill = h('i'); fill.id = 'azp12-fill'; bar.appendChild(fill);
    prog.appendChild(bar);
    var num = h('span', 'num', '٠٪'); num.id = 'azp12-num';
    prog.appendChild(num);
    app.appendChild(prog);

    /* الأجزاء */
    SECS.forEach(function (S) {
      var sec = h('section', 'azp12-sec');
      var head = h('div', 'azp12-h');
      head.appendChild(h('div', 'k', ar(S.n)));
      head.appendChild(h('h2', null, S.title));
      head.appendChild(h('div', 'tag', S.tag));
      sec.appendChild(head);
      sec.appendChild(p('azp12-lead', S.lead));
      (S.cards || []).forEach(function (c) {
        var card = h('div', 'azp12-card');
        if (c.h) card.appendChild(h('h3', null, c.h));
        if (c.p) c.p.forEach(function (t) { card.appendChild(p(null, t)); });
        if (c.li) { var ul = h('ul'); c.li.forEach(function (t) { ul.appendChild(h('li', null, t)); }); card.appendChild(ul); }
        sec.appendChild(card);
      });
      (S.figs || []).forEach(function (f) {
        var fig = h('figure', 'azp12-fig');
        var img = document.createElement('img');
        img.src = FIG + f[0]; img.alt = f[1]; img.loading = 'lazy';
        fig.appendChild(img);
        var capTxt = String(f[1]).replace(/^شكل\s*\([٠-٩0-9]+\)\s*:\s*/, '');
        fig.appendChild(h('figcaption', null, capTxt + ' — الكتاب ' + S.tag));
        sec.appendChild(fig);
      });
      sec.setAttribute('data-azp12-sec', S.key);
      sec.appendChild(doneBtn(S.key));
      app.appendChild(sec);
    });

    var ex = buildExplain(app); if (ex) app.appendChild(ex);
    var lf = buildLife(app); if (lf) app.appendChild(lf);
    var lb = buildLab(app); if (lb) app.appendChild(lb);

    /* أزرار: أسئلة الدرس + المعمل */
    var acts = h('div', 'azp12-acts');
    var qb = h('button', 'azp12-btn', 'أسئلة الدرس في البنك');
    qb.type = 'button';
    qb.addEventListener('click', function () {
      try {
        if (window.APP && typeof window.APP.startSession === 'function') { window.APP.startSession('science', 'practice'); return; }
      } catch (e) { }
      try { window.location.hash = 'practice:science'; } catch (e2) { }
    });
    acts.appendChild(qb);
    var lb2 = h('button', 'azp12-btn ghost', 'روح للمعمل');
    lb2.type = 'button';
    lb2.addEventListener('click', function () {
      var el = document.getElementById('azp12-lab-anchor');
      if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    acts.appendChild(lb2);
    app.appendChild(acts);
    app.appendChild(p('azp12-src', 'المصدر: كتاب العلوم «اكتشف وتعلم» — الصف الثالث الإعدادي — الترم الأول 2026/2027 — وزارة التربية والتعليم، ص٥٤–٦٣. صفحة الكتاب = صفحة PDF − ٧.'));

    /* عزل المعادلات في نص الصفحة، وفي المعمل/الودجت بعد التركيب (وبعد أي تحديث) */
    try { isoMath(app); } catch (eI) { }
    root.appendChild(app);

    /* المعمل والودجت يتركّبوا بعد ما العناصر تبقى في الصفحة */
    var anchor = document.createElement('div');
    anchor.id = 'azp12-lab-anchor';
    app.insertBefore(anchor, acts);
    try {
      ['lab-magnetism'].forEach(function (lid) {
        var L2 = NS.labs && NS.labs[lid];
        if (!L2) return;
        var nodes = document.querySelectorAll('[data-science-lab="' + lid + '"]');
        for (var i = 0; i < nodes.length; i++) { try { L2.mount(nodes[i]); } catch (e) { } }
      });
      var wg = NS.widgets['widget-science-1-2'];
      if (wg) {
        var wn = document.querySelectorAll('[data-science-widget="widget-science-1-2"]');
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
            var k = ents[i].target.getAttribute('data-azp12-sec');
            if (k && STATE.pos !== k) { STATE.pos = k; save(STATE); }
          }
        }, { rootMargin: '-30% 0px -60% 0px' });
        var all = document.querySelectorAll('[data-azp12-sec]');
        for (var m = 0; m < all.length; m++) io.observe(all[m]);
      }
    } catch (e4) { }
    if (STATE.pos) {
      var back = document.querySelector('[data-azp12-sec="' + STATE.pos + '"]');
      if (back && back.scrollIntoView) {
        try { back.scrollIntoView({ behavior: 'auto', block: 'start' }); } catch (e5) { }
      }
    }
  }

  NS.widgets[ID] = { id: ID, title: 'الدرس الثالث — القوى الكهربية والمغناطيسية', mount: mount };
  NS.labs['lesson-u2-l3'] = NS.widgets[ID];
  NS.lessons = NS.lessons || {};
  NS.lessons['science:1:2'] = { widget: ID, title: 'القوى الكهربية والمغناطيسية', pages: 'ص٥٤–٦٣' };

  function auto() {
    var nodes = document.querySelectorAll('[data-science-widget="' + ID + '"]');
    for (var i = 0; i < nodes.length; i++) mount(nodes[i]);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto);
  else auto();
})();
