/* =====================================================================
   widget-science-1-2 — ودجت داخل شاشة الدرس (نسخة الخطوات المتسلسلة)
   الدرس: science:1:2 «القوى الكهربية والمغناطيسية» (الوحدة الثانية — ص٥٤–٦٤)
   الفكرة الأساسية: الحفرية إيه، وفين بتتحفظ، وأنواعها، وإزاي بنقرأ منها الزمن.
   كل خطوة ليها كابشن نصي ثابت (cap) — سكربت الصوت بيتبني على نفس الكابشن.
   الاستخدام: <div data-science-widget="widget-science-1-2"></div>
   المصدر: كتاب العلوم — الثالث الإعدادي — الترم الأول — ص٥٤–٦٢
   ===================================================================== */
(function () {
  'use strict';
  var NS = (window.AzharScience = window.AzharScience || { labs: {}, widgets: {} });
  if (!NS.widgets) NS.widgets = {};
  var ID = 'widget-science-1-2';
  var FIG = 'assets/figures/science/';

  function h(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }

  var CSS = [
    '.azw-12{font-family:"Segoe UI",Tahoma,"Noto Naskh Arabic",serif;direction:rtl;color:#12211b;background:#fff;',
    'border:1px solid #e6e1d3;border-radius:20px;padding:16px;}',
    '.azw-12 *{box-sizing:border-box;}',
    '.azw-12 .hd{display:flex;align-items:center;gap:8px;margin-bottom:4px;flex-wrap:wrap;}',
    '.azw-12 .tag{background:#f7f4ec;border:1px solid #e6e1d3;color:#0c3a2d;font-size:11px;padding:3px 9px;border-radius:999px;}',
    '.azw-12 .ttl{font-weight:700;font-size:15px;color:#0c3a2d;}',
    '.azw-12 .sb{font-size:12px;color:#6c7c74;margin:2px 0 12px;line-height:1.7;}',
    '.azw-12 .dots{display:flex;gap:5px;flex-wrap:wrap;margin:0 0 12px;}',
    '.azw-12 .dot{flex:1 1 14px;height:6px;border-radius:999px;background:#eae4d6;}',
    '.azw-12 .dot.done{background:#9ecfb6;}',
    '.azw-12 .dot.now{background:#0c3a2d;}',
    '.azw-12 .chips{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px;}',
    '.azw-12 .chip{font:inherit;font-size:11.5px;border:1px solid #e6e1d3;background:#fbf9f3;color:#0c3a2d;',
    'border-radius:999px;padding:4px 10px;cursor:pointer;line-height:1.4;}',
    '.azw-12 .chip.on{background:#0c3a2d;border-color:#0c3a2d;color:#fff;}',
    '.azw-12 .panel{border:1px solid #e6e1d3;border-radius:14px;overflow:hidden;background:#fcfbf7;}',
    '.azw-12 .fig{width:100%;max-height:230px;object-fit:contain;background:#f2efe6;display:block;}',
    '.azw-12 .body{padding:12px 13px 14px;}',
    '.azw-12 .st{font-weight:700;font-size:14px;color:#0c3a2d;margin-bottom:6px;line-height:1.6;}',
    '.azw-12 .pg{font-size:11px;color:#8a8574;font-weight:400;}',
    '.azw-12 .cap{font-size:12.5px;line-height:1.95;color:#26352d;background:#f7f4ec;border:1px solid #e6e1d3;',
    'border-radius:12px;padding:10px 12px;margin-top:8px;}',
    '.azw-12 .cap b{color:#0c3a2d;}',
    '.azw-12 .note{font-size:12px;line-height:1.85;color:#5a4a1e;background:#fdf6e3;border:1px solid #e6d29a;',
    'border-radius:12px;padding:9px 11px;margin-top:8px;}',
    '.azw-12 .nav{display:flex;gap:8px;margin-top:12px;flex-wrap:wrap;}',
    '.azw-12 .btn{font:inherit;font-size:13px;border-radius:12px;padding:9px 16px;cursor:pointer;border:1px solid #0c3a2d;',
    'background:#0c3a2d;color:#fff;line-height:1.4;}',
    '.azw-12 .btn.ghost{background:#fff;color:#0c3a2d;}',
    '.azw-12 .btn[disabled]{background:#cfd8d3;border-color:#cfd8d3;cursor:not-allowed;}',
    '.azw-12 .src{font-size:11px;color:#6c7c74;margin-top:10px;}'
  ].join('');

  /* كل خطوة: chip (اختيار سريع) + st (عنوان الخطوة) + cap (الكابشن الثابت) */
  var STEPS = [
    { chip: 'خردة الحديد', st: 'المغناطيس الكهربي بيرفع الحديد', page: 'ص ٥٤', fig: 'science-1-2-01.jpg',
      cap: 'آلة نقل الخردة بتستخدم مغناطيس كهربي قوي بيرفع الحديد، ولما التيار ينقطع الحديد بيقع تاني.',
      note: 'المغناطيس هنا شغال بالكهرباء، مش مغناطيس دائم.' },
    { chip: 'تجربة أورستد', st: 'أورستد: التيار بيعمل مجال', page: 'ص ٥٥', fig: 'science-1-2-02.jpg',
      cap: 'أورستد لاحظ إن مرور تيار كهربي في سلك بينتج مجال مغناطيسي حواليه، والدليل إن إبرة البوصلة بتنحرف.',
      note: 'الانحراف ده حصل من غير أي لمس، يعني فيه أثر وصل من بعيد.' },
    { chip: 'المجال المغناطيسي', st: 'المجال المغناطيسي حوالين السلك', page: 'ص ٥٥', fig: 'science-1-2-02.jpg',
      cap: 'المجال المغناطيسي منطقة بتظهر فيها قوة المغناطيس أو قوة التيار، وبيتمثل بخطوط المجال.',
      note: 'شكل الخطوط بيقولنا اتجاه المجال وقوته.' },
    { chip: 'تركيب المغناطيس', st: 'تركيب المغناطيس الكهربي', page: 'ص ٥٦', fig: 'science-1-2-03.jpg',
      cap: 'المغناطيس الكهربي سلك نحاسي معزول ملفوف حول قلب من الحديد المطاوع، والقلب بيتمغنط بمرور التيار.',
      note: 'ولما التيار يتقطع، القلب بيفقد مغنطته على طول.' },
    { chip: 'قوة المغناطيس', st: 'إيه اللي بيقوّي المغناطيس الكهربي', page: 'ص ٥٧', fig: 'science-1-2-03.jpg',
      cap: 'قوة المغناطيس الكهربي بتزيد بزيادة عدد لفات الملف، وبزيادة شدة التيار، وباستخدام الحديد المطاوع كقلب.',
      note: 'وفي تجربة الدبابيس، القوة بتتقاس بعدد الدبابيس اللي بيشيلها.' },
    { chip: 'الحديد المطاوع', st: 'ليه القلب من حديد مطاوع', page: 'ص ٥٧', fig: 'science-1-2-03.jpg',
      cap: 'القلب بيتصنع من الحديد المطاوع لأنه بيكتسب المغنطة ويفقدها بسهولة، فالمغناطيس الكهربي مغناطيس مؤقت.',
      note: 'لو القلب فضل مغنط لفترة طويلة، الجهاز مش هيتحكم فيه.' },
    { chip: 'الجرس', st: 'تطبيق: الجرس الكهربائي', page: 'ص ٥٨', fig: null,
      cap: 'في الجرس الكهربائي، الضغط على الزر بيمغنط القلب فيجذب الشريحة وتضرب المطرقة الناقوس، ولحظتها الدائرة بتتفتح.',
      note: 'الفتح والقفل المتكرر هو اللي بيعمل صوت الجرس المتصل.' },
    { chip: 'سلك في مجال', st: 'القوة على سلك يمر به تيار', page: 'ص ٥٨', fig: 'science-1-2-05.jpg',
      cap: 'سلك مستقيم بيمر بيه تيار وموضوع عموديًا على اتجاه مجال مغناطيسي بيتأثر بقوة مغناطيسية في اتجاه معين.',
      note: 'ولو عكسنا اتجاه التيار، اتجاه القوة بيتعكس معاه.' },
    { chip: 'تركيب المحرك', st: 'تركيب المحرك الكهربي', page: 'ص ٥٩', fig: 'science-1-2-06.jpg',
      cap: 'المحرك الكهربي ملف من سلك نحاسي معزول قابل للدوران بين قطبي مغناطيس دائم قوي على شكل حرف U.',
      note: 'وطرفي الملف بيتصلوا بالمصدر عن طريق فرشتين.' },
    { chip: 'ليه بيدور', st: 'عزم الازدواج بيلف الملف', page: 'ص ٥٩', fig: 'science-1-2-07.jpg',
      cap: 'القوة المغناطيسية بتتولد على الضلعين الطوليين للملف، والقوتان متساويتان ومتضادتان ومختلفتان في خط العمل، فبيدور.',
      note: 'وده اسمه عزم الازدواج، ونفس الفكرة في مقود السيارة.' },
    { chip: 'تحويل الطاقة', st: 'المحرك بيحوّل الطاقة', page: 'ص ٦٠', fig: 'science-1-2-06.jpg',
      cap: 'المحرك الكهربي بيحوّل الطاقة الكهربية لطاقة حركية، وبيستخدم في الخلاطات والمراوح والغسالات والسيارات.',
      note: 'كل جهاز فيه موتور، جواه نفس الفكرة دي.' },
    { chip: 'المولد', st: 'المولد: حركة بتنتج كهرباء', page: 'ص ٦١', fig: 'science-1-2-10.jpg',
      cap: 'إدارة ملف بين قطبي المغناطيس بتخلي الملف يقطع خطوط المجال، فتتولد قوة دافعة كهربية، وبتزيد بزيادة السرعة.',
      note: 'المحرك بياخد كهرباء ويدّي حركة، والمولد بياخد حركة ويدّي كهرباء.' },
    { chip: 'التيار المتردد', st: 'التيار المتردد من المولد', page: 'ص ٦٢', fig: 'science-1-2-12.jpg',
      cap: 'المولدات في محطات توليد الطاقة بتنتج تيار متردد، وميزته إنه ينفع ينقل لمسافات دون فقد يُذكر في الطاقة.',
      note: 'وبينفع يتحوّل لتيار مستمر لما نحتاجه.' }
  ];

  var Q = {
    q: 'إيه اللي بيحصل للمغناطيس الكهربي لما التيار يتقطع؟',
    opts: ['القلب بيفقد مغنطته لأنه حديد مطاوع', 'القلب بيفضل مغناطيس دائم', 'القوة بتزيد مع الوقت'],
    ans: 0,
    why: 'القلب من الحديد المطاوع بيكتسب المغنطة ويفقدها بسهولة، فالمغناطيس الكهربي مغناطيس مؤقت (ص٥٦–٥٧).'
  };

  function mount(root) {
    if (!root) return;
    if (!document.getElementById('azw-12-css')) {
      var st = document.createElement('style'); st.id = 'azw-12-css'; st.textContent = CSS; document.head.appendChild(st);
    }
    root.innerHTML = '';
    var box = h('div', 'azw-12');

    var hd = h('div', 'hd');
    hd.appendChild(h('span', 'tag', 'خطوات متسلسلة'));
    hd.appendChild(h('span', 'ttl', 'السجل الحفري خطوة بخطوة'));
    box.appendChild(hd);
    box.appendChild(h('div', 'sb', 'امشي على الخطوات بالترتيب، وكل خطوة فيها شكل من الكتاب وكابشن بيشرحها.'));

    var dots = h('div', 'dots');
    var dotEls = [];
    STEPS.forEach(function () { var d = h('div', 'dot'); dotEls.push(d); dots.appendChild(d); });
    box.appendChild(dots);

    var chips = h('div', 'chips');
    var chipEls = [];
    STEPS.forEach(function (s, i) {
      var c = h('button', 'chip', s.chip);
      c.type = 'button';
      c.addEventListener('click', function () { go(i); });
      chipEls.push(c);
      chips.appendChild(c);
    });
    box.appendChild(chips);

    var panel = h('div', 'panel');
    box.appendChild(panel);

    var nav = h('div', 'nav');
    var prev = h('button', 'btn ghost', 'اللي قبله');
    var next = h('button', 'btn', 'الخطوة اللي بعدها');
    prev.type = 'button'; next.type = 'button';
    nav.appendChild(prev); nav.appendChild(next);
    box.appendChild(nav);
    box.appendChild(h('div', 'src', 'المصدر: كتاب العلوم — الثالث الإعدادي — الترم الأول — ص٥٤–٦٢.'));

    var cur = 0;
    function go(i) {
      cur = Math.max(0, Math.min(STEPS.length - 1, i));
      var s = STEPS[cur];
      panel.innerHTML = '';
      if (s.fig) {
        var img = document.createElement('img');
        img.className = 'fig';
        img.src = FIG + s.fig;
        img.alt = s.st;
        img.loading = 'lazy';
        panel.appendChild(img);
      }

      var body = h('div', 'body');
      var t = h('div', 'st', s.st + ' ');
      t.appendChild(h('span', 'pg', '(' + s.page + ')'));
      body.appendChild(t);
      body.appendChild(h('div', 'cap', s.cap));
      if (s.note) body.appendChild(h('div', 'note', s.note));
      panel.appendChild(body);

      dotEls.forEach(function (d, k) { d.className = 'dot' + (k < cur ? ' done' : k === cur ? ' now' : ''); });
      chipEls.forEach(function (c, k) { c.className = 'chip' + (k === cur ? ' on' : ''); });
      prev.disabled = cur === 0;
      next.disabled = cur === STEPS.length - 1;
      next.textContent = cur === STEPS.length - 1 ? 'خلصت الخطوات' : 'الخطوة اللي بعدها';
    }
    prev.addEventListener('click', function () { go(cur - 1); });
    next.addEventListener('click', function () { go(cur + 1); });
    go(0);

    var qw = h('div', 'q');
    qw.style.marginTop = '14px';
    qw.style.borderTop = '1px dashed #e6e1d3';
    qw.style.paddingTop = '12px';
    var qt = h('div', 'st', Q.q);
    qw.appendChild(qt);
    var qf = h('div', 'note');
    qf.style.display = 'none';
    var done = false;
    Q.opts.forEach(function (o, k) {
      var b = h('button', 'chip', o);
      b.type = 'button';
      b.style.display = 'block';
      b.style.width = '100%';
      b.style.textAlign = 'right';
      b.style.marginBottom = '7px';
      b.style.fontSize = '13px';
      b.style.padding = '9px 11px';
      b.addEventListener('click', function () {
        if (done) return;
        if (k === Q.ans) { done = true; b.style.background = '#2f7d5d'; b.style.color = '#fff'; qf.style.display = 'block'; qf.textContent = 'صح. ' + Q.why; }
        else { b.disabled = true; qf.style.display = 'block'; qf.textContent = 'مش الإجابة. افتكر إن الأعمق هو الأقدم.'; }
      });
      qw.appendChild(b);
    });
    qw.appendChild(qf);
    box.appendChild(qw);

    root.appendChild(box);
  }

  NS.widgets[ID] = { id: ID, lesson: 'science:1:2', lessonTitle: 'القوى الكهربية والمغناطيسية', title: 'من أورستد للمولد خطوة بخطوة', steps: STEPS.length, mount: mount };
  function auto() {
    var n = document.querySelectorAll('[data-science-widget="' + ID + '"]');
    for (var i = 0; i < n.length; i++) mount(n[i]);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto); else auto();
})();
