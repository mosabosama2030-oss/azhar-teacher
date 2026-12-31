/* =====================================================================
   widget-science-0-0 — ودجت داخل شاشة الدرس
   الدرس: science:0:0 «أنواع التفاعلات الكيميائية» (الوحدة الأولى — ص٢–١٤)
   الفكرة الأساسية للدرس: تصنيف التفاعل من صورته (اتحاد / انحلال / إحلال /
   تعادل / ترسيب).
   الاستخدام عند الدمج:
     <script src="widget-science-0-0.js"></script>
     <div data-science-widget="widget-science-0-0"></div>
   أو: AzharScience.widgets['widget-science-0-0'].mount(el)
   ملف مستقل تمامًا: لا مكتبات خارجية، ولا يلمس أي ملف من ملفات المحرك.
   كل معادلة هنا من نص كتاب العلوم — الثالث الإعدادي — الترم الأول، ومكتوب
   معها رقم الصفحة المطبوعة.
   ===================================================================== */
(function () {
  'use strict';
  var NS = (window.AzharScience = window.AzharScience || { labs: {}, widgets: {} });
  if (!NS.widgets) NS.widgets = {};

  var ID = 'widget-science-0-0';

  function h(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }

  /* ------------------------------- البيانات ------------------------------- */
  /* كل صف: معادلة من الكتاب + نوعها كما سمّاه الكتاب + صفحتها + سبب مختصر */
  var ROUNDS = [
    { eq: '2Mg + O₂ → 2MgO', ans: 'اتحاد مباشر', page: 'ص٤',
      why: 'مادتان (ماغنسيوم + أكسجين) اتحدتا لتكوين مركب واحد جديد هو أكسيد الماغنسيوم.' },
    { eq: 'CaCO₃ → CaO + CO₂', ans: 'انحلال حراري', page: 'ص٥',
      why: 'مركب واحد تفكك بالتسخين إلى مركبين، فالتفاعل انحلال حراري.' },
    { eq: 'Zn + CuSO₄ → ZnSO₄ + Cu', ans: 'إحلال بسيط', page: 'ص٨',
      why: 'الزنك حلّ محل النحاس في مركبه؛ عنصر واحد يحل محل عنصر في مركب.' },
    { eq: 'NaOH + HCl → NaCl + H₂O', ans: 'تعادل', page: 'ص١٠',
      why: 'قاعدة + حمض كوّنا ملحًا وماءً، وهذا تفاعل تعادل.' },
    { eq: 'AgNO₃ + NaCl → NaNO₃ + AgCl↓', ans: 'ترسيب', page: 'ص١١',
      why: 'كلوريد الفضة غير ذائب فترسّب في صورة راسب أبيض (السهم لأسفل).' }
  ];

  var TYPES = ['اتحاد مباشر', 'انحلال حراري', 'إحلال بسيط', 'إحلال مزدوج', 'تعادل', 'ترسيب'];

  var FINAL_Q = {
    q: 'من اللي شفته في الودجت: أي التفاعلات الآتية ينتج عنه راسب؟',
    opts: ['2Mg + O₂ → 2MgO', 'CaCO₃ → CaO + CO₂', 'AgNO₃ + NaCl → NaNO₃ + AgCl↓'],
    ans: 2,
    why: 'كلوريد الفضة AgCl غير ذائب في الماء، فيظهر راسب أبيض (الكتاب ص١١). أما أكسيد الماغنسيوم فمسحوق أبيض ناتج اتحاد، وكربونات الكالسيوم تتفكك بالحرارة إلى غاز ومركب صلب.'
  };

  /* --------------------------------- CSS --------------------------------- */
  var CSS = [
    '.azw-00{--e:#0c3a2d;--e2:#15523f;--gold:#c8a53c;--cream:#f7f4ec;--ink:#12211b;--muted:#6c7c74;',
    '--line:#e6e1d3;--ok:#2f7d5d;--bad:#b4452f;font-family:"Segoe UI",Tahoma,"Noto Naskh Arabic",serif;',
    'direction:rtl;background:#fff;border:1px solid var(--line);border-radius:20px;padding:16px 16px 14px;color:var(--ink);}',
    '.azw-00 *{box-sizing:border-box;}',
    '.azw-00 .w-head{display:flex;align-items:center;gap:8px;margin-bottom:4px;flex-wrap:wrap;}',
    '.azw-00 .w-tag{background:var(--cream);border:1px solid var(--line);color:var(--e);font-size:11px;',
    'padding:3px 9px;border-radius:999px;}',
    '.azw-00 .w-title{font-weight:700;font-size:15px;color:var(--e);}',
    '.azw-00 .w-sub{font-size:12px;color:var(--muted);margin:2px 0 12px;line-height:1.7;}',
    '.azw-00 .w-eq{background:linear-gradient(180deg,#0b2f25,#0c3a2d);color:#fff;border-radius:14px;',
    'padding:16px 12px;text-align:center;font-size:20px;font-weight:700;letter-spacing:.5px;',
    'direction:ltr;transition:box-shadow .3s;}',
    '.azw-00 .w-eq.glow{box-shadow:0 0 0 3px rgba(200,165,60,.55) inset;}',
    '.azw-00 .w-eq.shake{animation:azwshake .35s;}',
    '@keyframes azwshake{0%,100%{transform:translateX(0)}25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}',
    '.azw-00 .w-page{font-size:11px;color:#cfe6dc;margin-top:6px;direction:rtl;}',
    '.azw-00 .w-chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px;}',
    '.azw-00 .w-chip{flex:1 1 auto;min-width:calc(33% - 8px);border:1px solid var(--line);background:var(--cream);',
    'color:var(--e);border-radius:12px;padding:9px 6px;font-size:13px;font-family:inherit;cursor:pointer;',
    'transition:transform .12s,background .2s,border-color .2s;}',
    '.azw-00 .w-chip:hover{background:#fff;}',
    '.azw-00 .w-chip:active{transform:scale(.97);}',
    '.azw-00 .w-chip.ok{background:var(--ok);border-color:var(--ok);color:#fff;}',
    '.azw-00 .w-chip.bad{background:#fbe9e5;border-color:var(--bad);color:var(--bad);}',
    '.azw-00 .w-chip:disabled{cursor:default;opacity:.85;}',
    '.azw-00 .w-feed{margin-top:11px;font-size:13px;line-height:1.8;border-radius:12px;padding:10px 12px;display:none;}',
    '.azw-00 .w-feed.show{display:block;}',
    '.azw-00 .w-feed.ok{background:#eef7f2;border:1px solid #cbe7d9;color:#1d5b43;}',
    '.azw-00 .w-feed.bad{background:#fdf1ee;border:1px solid #f2d3cb;color:#8e3a28;}',
    '.azw-00 .w-foot{display:flex;align-items:center;justify-content:space-between;margin-top:12px;gap:8px;}',
    '.azw-00 .w-prog{font-size:12px;color:var(--muted);}',
    '.azw-00 .w-next{background:var(--e);color:#fff;border:0;border-radius:12px;padding:9px 16px;',
    'font-size:13px;font-family:inherit;cursor:pointer;}',
    '.azw-00 .w-next[disabled]{opacity:.4;cursor:default;}',
    '.azw-00 .w-q{margin-top:14px;border-top:1px dashed var(--line);padding-top:12px;display:none;}',
    '.azw-00 .w-q.show{display:block;}',
    '.azw-00 .w-qt{font-size:13.5px;font-weight:700;margin-bottom:9px;line-height:1.7;}',
    '.azw-00 .w-opt{display:block;width:100%;text-align:right;border:1px solid var(--line);background:var(--cream);',
    'border-radius:12px;padding:9px 11px;margin-bottom:7px;font-size:13px;font-family:inherit;cursor:pointer;',
    'color:var(--ink);transition:background .2s;}',
    '.azw-00 .w-opt:hover{background:#fff;}',
    '.azw-00 .w-opt.ok{background:var(--ok);border-color:var(--ok);color:#fff;}',
    '.azw-00 .w-opt.bad{background:#fbe9e5;border-color:var(--bad);color:var(--bad);}',
    '.azw-00 .w-done{font-size:12px;color:var(--muted);margin-top:6px;}'
  ].join('');

  /* -------------------------------- الودجت -------------------------------- */
  function mount(root) {
    if (!root) return;
    if (!document.getElementById('azw-00-css')) {
      var st = document.createElement('style');
      st.id = 'azw-00-css';
      st.textContent = CSS;
      document.head.appendChild(st);
    }
    root.innerHTML = '';

    var box = h('div', 'azw-00');
    var head = h('div', 'w-head');
    head.appendChild(h('span', 'w-tag', 'تفاعل سريع'));
    head.appendChild(h('span', 'w-title', 'صنّف التفاعل من صورته'));
    box.appendChild(head);
    box.appendChild(h('div', 'w-sub',
      'اقرأ المعادلة من الكتاب، واختر نوع التفاعل. لو غلطت هتلاقي السبب، ولو صح هتعرف ليه.'));

    var eqBox = h('div', 'w-eq');
    var eqTxt = h('div', null, '');
    var pageTxt = h('div', 'w-page', '');
    eqBox.appendChild(eqTxt);
    eqBox.appendChild(pageTxt);
    box.appendChild(eqBox);

    var chips = h('div', 'w-chips');
    box.appendChild(chips);

    var feed = h('div', 'w-feed');
    box.appendChild(feed);

    var foot = h('div', 'w-foot');
    var prog = h('div', 'w-prog', '');
    var next = h('button', 'w-next', 'التالي');
    next.disabled = true;
    foot.appendChild(prog);
    foot.appendChild(next);
    box.appendChild(foot);

    var qWrap = h('div', 'w-q');
    box.appendChild(qWrap);

    var idx = 0, solved = false, score = 0, buttons = [];

    TYPES.forEach(function (t) {
      var b = h('button', 'w-chip', t);
      b.type = 'button';
      b.addEventListener('click', function () { pick(t, b); });
      buttons.push(b);
      chips.appendChild(b);
    });

    function render() {
      var r = ROUNDS[idx];
      solved = false;
      eqTxt.textContent = r.eq;
      pageTxt.textContent = 'كتاب العلوم — الثالث الإعدادي — الترم الأول — ' + r.page;
      feed.className = 'w-feed';
      feed.textContent = '';
      next.disabled = true;
      next.textContent = idx === ROUNDS.length - 1 ? 'خلّصت — السؤال' : 'التالي';
      prog.textContent = 'تفاعل ' + (idx + 1) + ' من ' + ROUNDS.length;
      eqBox.className = 'w-eq';
      buttons.forEach(function (b) { b.className = 'w-chip'; b.disabled = false; });
    }

    function pick(t, btn) {
      if (solved) return;
      var r = ROUNDS[idx];
      if (t === r.ans) {
        solved = true;
        score++;
        btn.className = 'w-chip ok';
        buttons.forEach(function (b) { b.disabled = true; });
        feed.className = 'w-feed ok show';
        feed.textContent = 'صح — ' + r.why + ' (' + r.page + ')';
        eqBox.className = 'w-eq glow';
        next.disabled = false;
      } else {
        btn.className = 'w-chip bad';
        btn.disabled = true;
        feed.className = 'w-feed bad show';
        feed.textContent = 'مش النوع ده. بص على عدد المواد الداخلة والخارجة في المعادلة، وجرّب تاني.';
        eqBox.className = 'w-eq shake';
        setTimeout(function () { eqBox.className = 'w-eq'; }, 400);
      }
    }

    next.addEventListener('click', function () {
      if (idx < ROUNDS.length - 1) { idx++; render(); return; }
      showFinal();
    });

    var finalShown = false;
    function showFinal() {
      if (finalShown) return;
      finalShown = true;
      chips.style.display = 'none';
      eqBox.style.display = 'none';
      feed.className = 'w-feed';
      feed.textContent = '';
      prog.textContent = 'صنّفت ' + score + ' من ' + ROUNDS.length + ' صح';
      next.disabled = true;
      next.style.display = 'none';

      qWrap.className = 'w-q show';
      qWrap.appendChild(h('div', 'w-qt', FINAL_Q.q));
      var answered = false;
      FINAL_Q.opts.forEach(function (o, i) {
        var b = h('button', 'w-opt', o);
        b.type = 'button';
        b.addEventListener('click', function () {
          if (answered) return;
          answered = true;
          var all = qWrap.querySelectorAll('.w-opt');
          if (i === FINAL_Q.ans) {
            b.className = 'w-opt ok';
            qWrap.appendChild(mkFeed('ok', 'صح. ' + FINAL_Q.why));
          } else {
            b.className = 'w-opt bad';
            all[FINAL_Q.ans].className = 'w-opt ok';
            qWrap.appendChild(mkFeed('bad', 'الإجابة الصح هي: ' + FINAL_Q.opts[FINAL_Q.ans] + '. ' + FINAL_Q.why));
          }
          all.forEach(function (x) { x.disabled = true; });
        });
        qWrap.appendChild(b);
      });
    }

    function mkFeed(kind, txt) {
      var f = h('div', 'w-feed ' + kind + ' show', txt);
      return f;
    }

    root.appendChild(box);
    render();
  }

  NS.widgets[ID] = {
    id: ID,
    lesson: 'science:0:0',
    lessonTitle: 'أنواع التفاعلات الكيميائية',
    title: 'صنّف التفاعل من صورته',
    mount: mount
  };

  function auto() {
    var nodes = document.querySelectorAll('[data-science-widget="' + ID + '"]');
    for (var i = 0; i < nodes.length; i++) mount(nodes[i]);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto);
  else auto();
})();
