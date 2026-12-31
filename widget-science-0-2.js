/* =====================================================================
   widget-science-0-2 — درس «التدخين ومخاطره»
   العلوم — الصف الثالث الإعدادي الأزهري — الترم الأول 2026/2027
   الوحدة الأولى · الدرس الثالث · ص ٢٥ – ٣٣ (كتاب الطالب، وزارة التربية والتعليم)

   المصدر الوحيد للمحتوى: صفحات الكتاب ٢٥–٣٣. كل رقم صفحة مكتوب جنب كل معلومة.
   الصور: مقصوصة من صفحات الكتاب نفسها (assets/figures/science/u1l3/).
   الرسومات: SVG مرسومة هنا بأسلوب ٢.٥D (عمق + ظل + تدرّج) — مفيش أي صورة مولَّدة.
   كل رمز لاتيني أو معادلة جوه عنصر لوحده بـ direction:ltr; unicode-bidi:isolate.
   مفيش أي مكتبة خارجية، والملف مستقل تمامًا: بيحطّ نفسه على أي
   [data-science-widget="widget-science-0-2"] أو [data-science-widget="widget-science-u1l3"].
   ===================================================================== */
(function () {
  'use strict';
  var NS = (window.AzharScience = window.AzharScience || { labs: {}, widgets: {} });
  if (!NS.widgets) NS.widgets = {};

  var ID = 'widget-science-0-2';
  var ALIAS = 'widget-science-u1l3';
  /* مسار الصور: افتراضيًا من جذر التطبيق، والصفحة المستقلة بتغيّره */
  var IMG = window.AZ_U1L3_IMG || 'assets/figures/science/u1l3/';
  /* خط Cairo محلي جنب الصور (assets/fonts) — مش خط نظام */
  var FONT = (window.AZ_U1L3_FONT || (IMG.replace(/figures\/science\/u1l3\/?$/, 'fonts/')));

  /* ------------------------------- أدوات ------------------------------- */
  function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c];
    });
  }
  /* أي رمز لاتيني: عنصر لوحده، اتجاهه لاتيني ومعزول عن النص العربي */
  function L(t) {
    return '<span class="azl3-ltr" dir="ltr" style="direction:ltr;unicode-bidi:isolate">' + esc(t) + '</span>';
  }
  function fig(src, cap, page) {
    return '<figure class="azl3-fig"><img src="' + IMG + src + '" alt="' + esc(cap) + '" loading="lazy">' +
      '<figcaption>' + esc(cap) + (page ? ' <span class="azl3-pg">ص ' + esc(page) + '</span>' : '') + '</figcaption></figure>';
  }
  function note(html, page, label) {
    return '<div class="azl3-note"><div class="azl3-note-h">' + esc(label || 'من الكتاب') +
      (page ? ' <span class="azl3-pg">ص ' + esc(page) + '</span>' : '') + '</div>' + html + '</div>';
  }
  function say(html) { return '<p class="azl3-say">' + html + '</p>'; }

  /* -------------------------------- CSS -------------------------------- */
  var CSS = [
    '.azl3{direction:rtl;font-family:"Cairo","Noto Naskh Arabic","Segoe UI",Tahoma,serif;color:#12211b;',
    'background:linear-gradient(180deg,#fffdf8 0%,#fbf8f0 100%);border:1px solid #e6e1d3;border-radius:22px;',
    'box-shadow:0 14px 40px rgba(12,58,45,.10);overflow:hidden;position:relative;}',
    '.azl3 *{box-sizing:border-box;}',
    '.azl3 img{max-width:100%;display:block;}',

    /* الغلاف */
    '.azl3-head{background:linear-gradient(160deg,#0c3a2d 0%,#0a2f25 70%,#0b3529 100%);color:#eaf2ee;padding:22px 22px 18px;',
    'position:relative;overflow:hidden;}',
    '.azl3-head:after{content:"";position:absolute;inset:auto -60px -120px auto;width:320px;height:320px;border-radius:50%;',
    'background:radial-gradient(circle,rgba(200,165,60,.30),transparent 65%);}',
    '.azl3-kicker{font-size:12.5px;color:#efdca6;letter-spacing:.2px;display:flex;gap:8px;align-items:center;flex-wrap:wrap;}',
    '.azl3-kicker b{background:rgba(200,165,60,.18);border:1px solid rgba(200,165,60,.42);border-radius:999px;',
    'padding:3px 10px;font-weight:600;color:#f4e6bd;}',
    '.azl3-h1{font-size:26px;margin:10px 0 4px;line-height:1.35;font-weight:700;}',
    '.azl3-sub{font-size:13px;color:rgba(234,242,238,.72);margin:0;}',
    '.azl3-bar{height:5px;background:rgba(255,255,255,.14);border-radius:99px;margin-top:16px;overflow:hidden;}',
    '.azl3-bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#c8a53c,#efdca6);transition:width .35s ease;}',

    /* شريط الخطوات */
    '.azl3-steps{display:flex;gap:8px;padding:12px 16px;background:#f7f4ec;border-bottom:1px solid #e6e1d3;overflow-x:auto;',
    '-webkit-overflow-scrolling:touch;scrollbar-width:thin;}',
    '.azl3-chip{flex:0 0 auto;border:1px solid #e0d9c6;background:#fff;color:#3c4a43;font-family:inherit;font-size:12.5px;',
    'padding:8px 12px;border-radius:999px;cursor:pointer;white-space:nowrap;transition:.16s;display:flex;align-items:center;gap:6px;}',
    '.azl3-chip b{font-weight:700;color:#0c3a2d;}',
    '.azl3-chip:hover{border-color:#c8a53c;}',
    '.azl3-chip.is-on{background:#0c3a2d;border-color:#0c3a2d;color:#fff;}',
    '.azl3-chip.is-on b{color:#efdca6;}',
    '.azl3-chip.is-done{border-color:#9fd0b6;background:#eef7f2;}',
    '.azl3-chip.is-on.is-done{background:#0c3a2d;border-color:#0c3a2d;}',
    '.azl3-tick{color:#2f7d5d;font-size:11px;}',
    '.azl3-chip.is-on .azl3-tick{color:#9fd0b6;}',

    /* المسرح */
    '.azl3-stage{padding:20px 22px 8px;min-height:420px;}',
    '.azl3-title{font-size:20px;margin:0 0 4px;color:#0c3a2d;font-weight:700;display:flex;gap:10px;align-items:baseline;flex-wrap:wrap;}',
    '.azl3-title .azl3-pg{font-size:12px;}',
    '.azl3-lead{font-size:14px;color:#55655d;margin:0 0 16px;line-height:1.8;}',
    '.azl3-say{font-size:14.5px;line-height:2;margin:0 0 12px;color:#1d2c25;}',
    '.azl3-say b{color:#0c3a2d;}',
    '.azl3-pg{display:inline-block;font-size:11.5px;color:#8a6d1f;background:#fbf3d9;border:1px solid #eddfae;',
    'border-radius:999px;padding:2px 9px;vertical-align:middle;font-variant-numeric:tabular-nums;}',
    '.azl3-ltr{font-family:"Segoe UI",Tahoma,sans-serif;letter-spacing:.2px;}',

    /* كروت */
    '.azl3-card{background:#fff;border:1px solid #e6e1d3;border-radius:16px;padding:14px 16px;box-shadow:0 2px 10px rgba(12,58,45,.05);}',
    '.azl3-grid{display:grid;gap:12px;}',
    '.azl3-g2{grid-template-columns:repeat(2,minmax(0,1fr));}',
    '.azl3-g3{grid-template-columns:repeat(3,minmax(0,1fr));}',
    '.azl3-side{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,.85fr);gap:16px;align-items:start;}',

    /* صور */
    '.azl3-fig{margin:0;background:#fff;border:1px solid #e6e1d3;border-radius:14px;overflow:hidden;}',
    '.azl3-fig img{width:100%;height:auto;background:#fff;}',
    '.azl3-fig img.azl3-hero{max-height:400px;object-fit:contain;background:#f2f4f3;}',
    '.azl3-fig figcaption{font-size:12px;color:#5d6d65;padding:8px 10px;border-top:1px solid #efeadd;line-height:1.6;}',
    '.azl3-figs{display:grid;gap:12px;grid-template-columns:repeat(2,minmax(0,1fr));}',
    '.azl3-figs img{max-height:230px;object-fit:cover;object-position:center 40%;}',

    /* ملاحظة من الكتاب */
    '.azl3-note{background:#fbf7ea;border:1px solid #eee2c2;border-inline-start:4px solid #c8a53c;border-radius:12px;',
    'padding:11px 14px;font-size:13.5px;line-height:1.95;color:#4a3d18;margin:14px 0;}',
    '.azl3-note-h{font-size:12px;font-weight:700;color:#8a6d1f;margin-bottom:4px;display:flex;gap:8px;align-items:center;}',
    '.azl3-note .azl3-pg{background:#fff;border-color:#e6d8ad;}',

    /* أزرار */
    '.azl3-btn{border:0;border-radius:12px;padding:11px 18px;font-family:inherit;font-size:14px;cursor:pointer;',
    'background:#0c3a2d;color:#fff;font-weight:600;transition:.16s;box-shadow:0 6px 16px rgba(12,58,45,.18);}',
    '.azl3-btn:hover{background:#15523f;transform:translateY(-1px);}',
    '.azl3-btn:disabled{opacity:.45;cursor:not-allowed;transform:none;box-shadow:none;}',
    '.azl3-btn.ghost{background:#fff;color:#0c3a2d;border:1px solid #cfc7b1;box-shadow:none;font-weight:500;}',
    '.azl3-btn.ghost:hover{background:#f7f4ec;}',
    '.azl3-btn.gold{background:linear-gradient(160deg,#c8a53c,#a9862a);color:#231a02;}',
    '.azl3-row{display:flex;gap:10px;flex-wrap:wrap;align-items:center;}',
    '.azl3-hint{font-size:12.5px;color:#6c7c74;}',

    /* السحب والإفلات */
    '.azl3-drag{cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none;}',
    '.azl3-drag:active{cursor:grabbing;}',
    '.azl3-drag.is-dragging{opacity:.35;}',
    '.azl3-drag.is-locked{cursor:default;opacity:1;}',
    '.azl3-ghost{position:fixed;z-index:99999;pointer-events:none;opacity:.96;transform:rotate(-2deg) scale(1.03);',
    'box-shadow:0 18px 40px rgba(12,58,45,.28);border-radius:12px;background:#fff;}',
    '.azl3-drop{border:2px dashed #d8cfb6;border-radius:14px;background:#fdfbf5;transition:.14s;}',
    '.azl3-drop.is-over{border-color:#c8a53c;background:#fdf5df;transform:translateY(-2px);}',
    '.azl3-drop.is-filled{border-style:solid;border-color:#9fd0b6;background:#f2faf5;}',
    '.azl3-drop.is-bad{border-color:#c9705a;background:#fdf1ee;animation:azl3-shake .34s;}',
    '@keyframes azl3-shake{0%,100%{transform:translateX(0)}25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}',

    /* عناصر السحب */
    '.azl3-tile{background:#fff;border:1px solid #ddd5c0;border-radius:12px;padding:10px 12px;font-size:13.5px;',
    'line-height:1.6;display:flex;align-items:center;gap:8px;justify-content:space-between;}',
    '.azl3-tile .k{font-weight:700;color:#0c3a2d;}',
    '.azl3-tile .v{font-size:12px;color:#6c7c74;}',
    '.azl3-tile.is-picked{border-color:#c8a53c;box-shadow:0 0 0 3px rgba(200,165,60,.22);}',

    /* خيارات */
    '.azl3-opt{display:flex;align-items:center;gap:10px;width:100%;text-align:right;border:1px solid #e0d9c6;background:#fff;border-radius:12px;',
    'padding:11px 13px;margin-bottom:8px;font-size:14px;font-family:inherit;cursor:pointer;color:#12211b;transition:.14s;}',
    '.azl3-mark{flex:0 0 26px;height:26px;border-radius:8px;background:#f1ece0;color:#0c3a2d;font-weight:700;font-size:12.5px;display:flex;align-items:center;justify-content:center;}',
    '.azl3-opt.ok .azl3-mark{background:rgba(255,255,255,.28);color:#fff;}',
    '.azl3-opt.bad .azl3-mark{background:rgba(180,69,47,.14);color:#b4452f;}',
    '.azl3-otext{flex:1;line-height:1.7;}',
    '.azl3-check{flex:0 0 20px;height:20px;border-radius:6px;border:2px solid #cfc7b1;background:#fff;position:relative;}',
    '.azl3-opt.ok .azl3-check{background:#2f7d5d;border-color:#2f7d5d;}',
    '.azl3-opt.ok .azl3-check:after{content:"✓";position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:12px;color:#fff;}',
    '.azl3-opt:hover{background:#fbf8f0;border-color:#c8a53c;}',
    '.azl3-opt.ok{background:#2f7d5d;border-color:#2f7d5d;color:#fff;}',
    '.azl3-opt.bad{background:#fbe9e5;border-color:#b4452f;color:#b4452f;}',
    '.azl3-fb{font-size:13px;line-height:1.9;border-radius:12px;padding:10px 13px;margin-top:6px;display:none;}',
    '.azl3-fb.show{display:block;}',
    '.azl3-fb.ok{background:#eef7f2;border:1px solid #cbe7d9;color:#1d5b43;}',
    '.azl3-fb.bad{background:#fdf1ee;border:1px solid #f2d3cb;color:#8e3a28;}',

    /* التذييل */
    '.azl3-foot{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:14px 22px 18px;',
    'border-top:1px solid #eee9db;background:#fdfbf5;flex-wrap:wrap;}',
    '.azl3-foot .azl3-hint{flex:1;min-width:120px;}',

    /* مشاهد SVG */
    '.azl3-scene{background:linear-gradient(180deg,#f2f8f5 0%,#eaf3ee 100%);border:1px solid #d8e6de;border-radius:16px;',
    'padding:8px;display:flex;justify-content:center;}',
    '.azl3-scene svg{width:100%;max-width:340px;height:auto;}',
    '.azl3-meter{height:12px;border-radius:99px;background:#e7e2d5;overflow:hidden;}',
    '.azl3-meter i{display:block;height:100%;width:100%;border-radius:99px;transition:width .5s ease,background .5s ease;}',
    '.azl3-stat{display:flex;justify-content:space-between;font-size:12.5px;color:#4d5c55;margin-bottom:5px;}',

    /* الموبايل */
    '@media (max-width:720px){',
    '.azl3-h1{font-size:21px}.azl3-stage{padding:16px 14px 6px}.azl3-head{padding:18px 14px 14px}',
    '.azl3-g2,.azl3-g3,.azl3-side,.azl3-figs{grid-template-columns:minmax(0,1fr)}',
    '.azl3-say{font-size:14px;line-height:1.95}.azl3-foot{padding:12px 14px 16px}',
    '.azl3-fig img.azl3-hero{max-height:260px}',
    '.azl3-figs img{max-height:190px}',
    '.azl3-btn{flex:1;padding:12px 14px}.azl3-title{font-size:18px}',
    '.azl3-steps{flex-wrap:wrap;overflow-x:visible;gap:6px;padding:10px 12px}',
    '.azl3-chip{font-size:11.5px;padding:6px 10px}',
    '}'
  ].join('');

  function injectCSS() {
    if (document.getElementById('azl3-css')) return;
    var faces =
      '@font-face{font-family:"Cairo";font-style:normal;font-weight:400 700;font-display:swap;' +
      'src:url("' + FONT + 'Cairo-ar.woff2") format("woff2");' +
      'unicode-range:U+0600-06FF,U+0750-077F,U+08A0-08FF,U+FB50-FDFF,U+FE70-FEFF,U+200C-200E,U+2010-2011}' +
      '@font-face{font-family:"Cairo";font-style:normal;font-weight:400 700;font-display:swap;' +
      'src:url("' + FONT + 'Cairo-lat.woff2") format("woff2");' +
      'unicode-range:U+0000-00FF,U+2000-206F,U+20AC,U+2190-21FF,U+2212}';
    var st = document.createElement('style');
    st.id = 'azl3-css';
    st.textContent = faces + CSS;
    document.head.appendChild(st);
  }

  /* ---------------------------- السحب بإيدها ----------------------------
     سحب بالإصبع أو بالماوس. أثناء السحب بنشيل الغوست من تحت الإصبع
     (pointer-events:none) عشان نعرف المنطقة اللي تحته، وبنلوّنها. */
  var drag = null;
  function zoneUnder(x, y) {
    var t = document.elementFromPoint(x, y);
    while (t && t !== document.body) {
      if (t.getAttribute && t.getAttribute('data-drop') != null) return t;
      t = t.parentNode;
    }
    return null;
  }
  function moveGhost(x, y) {
    if (!drag) return;
    drag.ghost.style.left = (x - drag.dx) + 'px';
    drag.ghost.style.top = (y - drag.dy) + 'px';
  }
  function onMove(ev) {
    if (!drag) return;
    ev.preventDefault();
    moveGhost(ev.clientX, ev.clientY);
    var z = zoneUnder(ev.clientX, ev.clientY);
    if (drag.zone && drag.zone !== z) drag.zone.classList.remove('is-over');
    drag.zone = z;
    if (z && !z.classList.contains('is-filled')) z.classList.add('is-over');
    drag.moved = true;
  }
  function onUp(ev) {
    if (!drag) return;
    document.removeEventListener('pointermove', onMove);
    document.removeEventListener('pointerup', onUp);
    document.removeEventListener('pointercancel', onUp);
    var d = drag; drag = null;
    d.ghost.parentNode && d.ghost.parentNode.removeChild(d.ghost);
    d.node.classList.remove('is-dragging');
    if (d.zone) d.zone.classList.remove('is-over');
    var z = zoneUnder(ev.clientX, ev.clientY);
    if (z && d.onDrop) d.onDrop(z, d.payload);
    else if (d.onCancel) d.onCancel();
  }
  function makeDrag(node, payload, onDrop, onCancel) {
    node.classList.add('azl3-drag');
    node.addEventListener('pointerdown', function (ev) {
      if (ev.button != null && ev.button !== 0) return;
      if (node.classList.contains('is-locked')) return;
      if (drag) return;
      ev.preventDefault();
      var r = node.getBoundingClientRect();
      var ghost = node.cloneNode(true);
      ghost.className = node.className.replace('is-picked', '') + ' azl3-ghost';
      ghost.style.width = r.width + 'px';
      ghost.style.height = r.height + 'px';
      document.body.appendChild(ghost);
      drag = {
        node: node, ghost: ghost, dx: ev.clientX - r.left, dy: ev.clientY - r.top,
        payload: payload, onDrop: onDrop, onCancel: onCancel, zone: null, moved: false
      };
      moveGhost(ev.clientX, ev.clientY);
      node.classList.add('is-dragging');
      document.addEventListener('pointermove', onMove, { passive: false });
      document.addEventListener('pointerup', onUp);
      document.addEventListener('pointercancel', onUp);
    });
  }

/*__PART2__*/
  /* =====================================================================
     الخطوات — كل خطوة فيها تفاعل بإيدها: تسحب / توصّل / تختار / تشغّل / تصلّح
     ===================================================================== */
  var STEPS = [];

  /* ------------------------- ٠ · البداية والمصطلحات ------------------------- */
  STEPS.push({
    chip: 'البداية',
    render: function (host) {
      host.innerHTML =
        '<h3 class="azl3-title">التدخين ومخاطره <span class="azl3-pg">ص ٢٥ – ٣٣</span></h3>' +
        '<p class="azl3-lead">الدرس بيجاوب على أربع أسئلة: إيه مكوّنات دخان السيجارة؟ إيه تأثير السلوك ده على صحة الإنسان؟ إيه اللي بيحصل للمحيطين؟ وليه لازم نتوقف عن التدخين؟</p>' +
        '<div class="azl3-side">' +
          '<div>' + fig('hero-cover.jpg', 'من صفحة الدرس: أدوات التجربة — زجاجة بلاستيكية وسدادة وقطن وسيجارة', '٢٥').replace('<img ','<img class="azl3-hero" ') + '</div>' +
          '<div class="azl3-card">' +
            '<div class="azl3-note-h" style="margin-bottom:8px">أهداف الدرس <span class="azl3-pg">ص ٢٥</span></div>' +
            '<ol style="margin:0;padding-inline-start:20px;font-size:13.5px;line-height:2;color:#26352d">' +
              '<li>يُعدّد بعض المواد الكيميائية المكوّنة للتبغ.</li>' +
              '<li>يحدّد المواد الكيميائية الناتجة عن احتراق التبغ.</li>' +
              '<li>يميّز بين أنواع التدخين: المباشر، والسلبي، والتقليدي، والإلكتروني.</li>' +
              '<li>يُقدّر أضرار التدخين بكل أنواعه على المدخنين والمحيطين بهم.</li>' +
              '<li>يُقيّم أضرار التدخين على البيئة.</li>' +
              '<li>يُسهم في إعداد مادة إعلامية للتوعية ضد عادة التدخين.</li>' +
            '</ol>' +
          '</div>' +
        '</div>' +
        '<h4 style="margin:22px 0 6px;font-size:16px;color:#0c3a2d">مصطلحات الدرس <span class="azl3-pg">ص ٢٥</span></h4>' +
        '<p class="azl3-hint" style="margin:0 0 10px">اسحبي المصطلح الإنجليزي وحطّيه على معناه العربي — أو اضغطي على المصطلح وبعدين على المعنى.</p>' +
        '<div class="azl3-grid azl3-g2">' +
          '<div id="azl3-term-pool" class="azl3-grid" style="align-content:start"></div>' +
          '<div id="azl3-term-slots" class="azl3-grid" style="align-content:start"></div>' +
        '</div>' +
        '<div class="azl3-fb" id="azl3-term-fb"></div>';

      var TERMS = [
        { ar: 'التبغ', en: 'Tobacco' },
        { ar: 'النيكوتين', en: 'Nicotine' },
        { ar: 'القطران', en: 'Tar' },
        { ar: 'الانفخام الرئوي', en: 'Emphysema' },
        { ar: 'التدخين السلبي', en: 'Passive Smoking' },
        { ar: 'التدخين الإلكتروني', en: 'Vaping' }
      ];
      var ORDER = [3, 0, 5, 2, 4, 1];
      var pool = host.querySelector('#azl3-term-pool');
      var slots = host.querySelector('#azl3-term-slots');
      var fb = host.querySelector('#azl3-term-fb');
      var done = 0, picked = null;

      TERMS.forEach(function (t, i) {
        var s = el('div', 'azl3-drop');
        s.setAttribute('data-drop', 'term-' + i);
        s.dataset.answer = String(i);
        s.style.padding = '10px 12px';
        s.style.fontSize = '13.5px';
        s.innerHTML = '<span style="color:#0c3a2d;font-weight:700;display:block">' + esc(t.ar) + '</span>' +
          '<span style="color:#b3bcb7;font-size:11.5px;display:block;margin-top:2px">اسحبي المقابل هنا</span>';
        slots.appendChild(s);
      });

      ORDER.forEach(function (idx) {
        var t = TERMS[idx];
        var tile = el('div', 'azl3-tile');
        tile.innerHTML = '<span class="k" dir="ltr" style="direction:ltr;unicode-bidi:isolate">' + esc(t.en) + '</span>' +
          '<span class="v">إنجليزي</span>';

        function accept(zone) {
          if (zone.dataset.answer !== String(idx)) {
            zone.classList.add('is-bad');
            setTimeout(function () { zone.classList.remove('is-bad'); }, 420);
            fb.className = 'azl3-fb bad show';
            fb.textContent = 'لأ — «' + t.en + '» مش معناها «' + TERMS[zone.dataset.answer].ar + '». جرّبي تاني.';
            return;
          }
          zone.classList.remove('is-over');
          zone.classList.add('is-filled');
          zone.innerHTML = '<span style="color:#0c3a2d;font-weight:700">' + esc(t.ar) + '</span> ' +
            '<span class="azl3-ltr" dir="ltr" style="direction:ltr;unicode-bidi:isolate;color:#2f7d5d;font-size:12px">' + esc(t.en) + '</span>';
          tile.classList.add('is-locked');
          tile.style.display = 'none';
          tile.classList.remove('is-picked');
          if (picked === tile) picked = null;
          done++;
          fb.className = 'azl3-fb ok show';
          fb.textContent = 'صح — ' + t.en + ' = ' + t.ar + '.';
          if (done === TERMS.length) {
            fb.textContent = 'تمام، الستة مصطلحات اتظبطوا. دلوقتي ادخلي على التجربة.';
            markDone(0);
          }
        }
        tile.__accept = accept;

        tile.addEventListener('click', function () {
          if (tile.classList.contains('is-locked')) return;
          if (picked === tile) { tile.classList.remove('is-picked'); picked = null; return; }
          if (picked) picked.classList.remove('is-picked');
          picked = tile; tile.classList.add('is-picked');
        });
        makeDrag(tile, idx, function (zone) { accept(zone); });
        pool.appendChild(tile);
      });

      slots.addEventListener('click', function (ev) {
        var z = ev.target.closest ? ev.target.closest('[data-drop]') : null;
        if (!z || !picked || z.classList.contains('is-filled')) return;
        picked.__accept(z);
      });
    }
  });

  /* --------------------- ١ · تجربة القطن: شغّلي بنفسك --------------------- */
  STEPS.push({
    chip: 'التجربة',
    render: function (host) {
      host.innerHTML =
        '<h3 class="azl3-title">تجربة الكتاب: إيه اللي بيدخل الرئة؟ <span class="azl3-pg">ص ٢٦</span></h3>' +
        '<p class="azl3-lead">زجاجة بلاستيكية شفافة، جواها قطعة قطن أبيض، وفي الغطاء ثقب بحجم السيجارة، وفي جنب الزجاجة سدادة. لما نشعل السيجارة ونحطها في الثقب، الهوا بيتسحب من السدادة، فالدخان يعدّي على القطن.</p>' +
        '<div class="azl3-side">' +
          '<div>' +
            '<div class="azl3-scene" id="azl3-bottle-zone" data-drop="cig" style="position:relative">' +
              '<svg viewBox="-74 0 394 400" role="img" aria-label="زجاجة التجربة والقطن"><defs><linearGradient id="azl3-glass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#dcefF4" stop-opacity=".95"/><stop offset=".45" stop-color="#eef8fa" stop-opacity=".8"/><stop offset="1" stop-color="#c8e3eb" stop-opacity=".95"/></linearGradient><radialGradient id="azl3-cot" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e6e1d6"/></radialGradient><linearGradient id="azl3-smoke" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#6d6a63" stop-opacity=".5"/><stop offset="1" stop-color="#b9b4a9" stop-opacity=".04"/></linearGradient><linearGradient id="azl3-cig" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e6e1d5"/></linearGradient></defs><ellipse cx="160" cy="374" rx="92" ry="13" fill="#0c3a2d" opacity=".10"/><path d="M132 92 L132 122 C104 132 80 152 80 192 L80 330 C80 350 96 364 116 364 L204 364 C224 364 240 350 240 330 L240 192 C240 152 216 132 188 122 L188 92 Z" fill="url(#azl3-glass)" stroke="#9dc4cf" stroke-width="2"/><path d="M96 200 C92 240 92 300 96 340" stroke="#ffffff" stroke-opacity=".65" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M224 200 C228 240 228 300 224 340" stroke="#ffffff" stroke-opacity=".35" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M132 92 h56 v34 h-56 z" fill="url(#azl3-glass)" stroke="#9dc4cf" stroke-width="2"/><path d="M126 72 h68 a10 10 0 0 1 10 10 v12 h-88 v-12 a10 10 0 0 1 10 -10 z" fill="#0c3a2d"/><ellipse cx="160" cy="72" rx="34" ry="8" fill="#15523f"/><ellipse cx="160" cy="72" rx="9" ry="3.4" fill="#0a2f25"/><g id="azl3-cig-in" opacity="0"><rect x="154" y="28" width="13" height="46" rx="3" fill="url(#azl3-cig)" stroke="#d9d3c4"/><rect x="154" y="28" width="13" height="9" rx="3" fill="#c8894a"/><rect x="154" y="37" width="13" height="3" fill="#8a5a2b" opacity=".55"/></g><g id="azl3-cotton"><circle cx="160" cy="186" r="27" fill="url(#azl3-cot)"/><circle cx="145" cy="177" r="13" fill="#fff" opacity=".9"/><circle cx="175" cy="181" r="12" fill="#fff" opacity=".85"/><circle cx="158" cy="200" r="11" fill="#f3efe6" opacity=".9"/></g><g id="azl3-smoke" opacity="0"><path d="M160 154 c-26 40 26 62 0 104 c-22 34 18 52 0 74" fill="none" stroke="url(#azl3-smoke)" stroke-width="14" stroke-linecap="round"/><path d="M160 164 c18 34 -20 56 2 96 c16 26 -12 40 2 58" fill="none" stroke="url(#azl3-smoke)" stroke-width="9" stroke-linecap="round" opacity=".7"/></g><circle cx="240" cy="320" r="15" fill="#d8cbb2" stroke="#bcae92"/><circle cx="240" cy="320" r="6" fill="#a89b80"/><path d="M160 186 L36 186" stroke="#b9c9c2" stroke-width="1.2" stroke-dasharray="4 3"/><text x="34" y="182" text-anchor="end" font-size="11.5" fill="#5d6d65" font-family="Cairo,Tahoma">قطعة قطن</text><path d="M118 330 L36 330" stroke="#b9c9c2" stroke-width="1.2" stroke-dasharray="4 3"/><text x="34" y="334" text-anchor="end" font-size="11.5" fill="#5d6d65" font-family="Cairo,Tahoma">زجاجة بلاستيكية</text><path d="M254 320 L296 320" stroke="#b9c9c2" stroke-width="1.2" stroke-dasharray="4 3"/><text x="298" y="324" text-anchor="start" font-size="11.5" fill="#5d6d65" font-family="Cairo,Tahoma">السدادة</text></svg>' +
            '</div>' +
            '<div class="azl3-row" style="margin-top:10px;justify-content:center">' +
              '<div class="azl3-tile azl3-drag" id="azl3-cig-tile" style="max-width:180px">' +
                '<span class="k"><svg width="34" height="14" viewBox="0 0 34 14" aria-hidden="true" style="vertical-align:-2px"><rect x="6" y="4" width="22" height="6" rx="2" fill="#fff" stroke="#c9c2b1"/><rect x="6" y="4" width="6" height="6" rx="2" fill="#c8894a"/><path d="M30 3 c3 2 -2 4 1 6" stroke="#b9b4a9" stroke-width="1.4" fill="none"/></svg> سيجارة مشتعلة</span><span class="v">اسحبيها للزجاجة</span></div>' +
            '</div>' +
            '<div class="azl3-row" style="margin-top:10px;justify-content:center">' +
              '<button class="azl3-btn" id="azl3-run" disabled>شغّلي السيجارة</button>' +
              '<button class="azl3-btn ghost" id="azl3-reset">أعيدي من الأول</button>' +
            '</div>' +
            '<div class="azl3-stat" style="margin-top:12px"><span>عدد السجائر اللي عدّت على القطن</span><b id="azl3-count" style="direction:ltr;unicode-bidi:isolate">٠ / ٣</b></div>' +
            '<div class="azl3-meter"><i id="azl3-meter" style="width:0%;background:linear-gradient(90deg,#e8d9a0,#8a5a2b)"></i></div>' +
          '</div>' +
          '<div>' +
            fig('f3-cotton.jpg', 'شكل (٣): نواتج احتراق التبغ على قطعة القطن — من الأبيض للبني الداكن', '٢٦') +
            fig('f6-burning-cig.jpg', 'شكل (٦): اشتعال السيجارة احتراقًا غير تام — دخان ورماد', '٢٧') +
            note('<b>اللي بيحصل:</b> مع مرور دخان السيجارة خلال قطعة القطن، بيتحول لونها من الأبيض للون الداكن أو البني، وده نتيجة ترسّب بعض نواتج الاحتراق بين ألياف القطن.', '٢٦') +
            '<div class="azl3-card" style="margin-top:12px"><div class="azl3-note-h" style="margin-bottom:6px">فكّري</div>' +
              '<div style="font-size:13.5px;line-height:1.9">لو ده اللي حصل في قطعة قطن صغيرة، تخيلي اللي بيحصل في رئة كاملة بعد سنين من التدخين.</div>' +
            '</div>' +
          '</div>' +
        '</div>';

      var zone = host.querySelector('#azl3-bottle-zone');
      var tile = host.querySelector('#azl3-cig-tile');
      var runBtn = host.querySelector('#azl3-run');
      var resetBtn = host.querySelector('#azl3-reset');
      var cig = host.querySelector('#azl3-cig-in');
      var smoke = host.querySelector('#azl3-smoke');
      var cotton = host.querySelector('#azl3-cotton');
      var countEl = host.querySelector('#azl3-count');
      var meter = host.querySelector('#azl3-meter');
      var loaded = false, n = 0, busy = false;
      var AR = ['٠', '١', '٢', '٣'];

      function setCotton(k) {
        /* من الأبيض للبني الداكن: بنغمّق لون الخيوط */
        var shades = ['#ffffff', '#d8c8a8', '#a98a5f', '#4a3524'];
        var s = shades[Math.min(k, 3)];
        var cs = cotton.querySelectorAll('circle');
        cs[0].setAttribute('fill', s);
        cs[1].setAttribute('fill', k === 0 ? '#ffffff' : shade(s, .12));
        cs[2].setAttribute('fill', k === 0 ? '#ffffff' : shade(s, .2));
        cs[3].setAttribute('fill', k === 0 ? '#f3efe6' : shade(s, .3));
      }
      function shade(hex, amt) {
        var r = parseInt(hex.slice(1, 3), 16), g = parseInt(hex.slice(3, 5), 16), b = parseInt(hex.slice(5, 7), 16);
        r = Math.round(r * (1 - amt)); g = Math.round(g * (1 - amt)); b = Math.round(b * (1 - amt));
        return 'rgb(' + r + ',' + g + ',' + b + ')';
      }
      function accept() {
        if (loaded || busy || n >= 3) return;
        loaded = true;
        zone.classList.add('is-filled');
        zone.classList.remove('is-over');
        cig.setAttribute('opacity', '1');
        tile.style.visibility = 'hidden';
        runBtn.disabled = false;
        runBtn.textContent = 'شغّلي السيجارة (' + AR[n + 1] + ')';
      }
      makeDrag(tile, 1, function () { accept(); });
      tile.addEventListener('click', function () { accept(); });

      runBtn.addEventListener('click', function () {
        if (!loaded || busy || n >= 3) return;
        busy = true; runBtn.disabled = true;
        smoke.setAttribute('opacity', '1');
        setTimeout(function () {
          n++;
          setCotton(n);
          countEl.textContent = AR[n] + ' / ٣';
          meter.style.width = (n / 3 * 100) + '%';
          smoke.setAttribute('opacity', '0');
          loaded = false; busy = false;
          cig.setAttribute('opacity', '0');
          zone.classList.remove('is-filled');
          tile.style.visibility = 'visible';
          if (n < 3) {
            runBtn.textContent = 'شغّلي السيجارة (' + AR[n + 1] + ')';
            runBtn.disabled = true;
          } else {
            runBtn.textContent = 'خلصت التجربة ✓';
            runBtn.disabled = true;
            markDone(1);
          }
        }, 1400);
      });
      resetBtn.addEventListener('click', function () {
        n = 0; loaded = false; busy = false; setCotton(0);
        countEl.textContent = '٠ / ٣'; meter.style.width = '0%';
        cig.setAttribute('opacity', '0'); smoke.setAttribute('opacity', '0');
        tile.style.visibility = 'visible'; zone.classList.remove('is-filled');
        runBtn.disabled = true; runBtn.textContent = 'شغّلي السيجارة';
      });
      setCotton(0);
    }
  });

/*__PART3__*/
  /* --------------------- ٢ · مكوّنات دخان التبغ: وصّلي --------------------- */
  STEPS.push({
    chip: 'المكوّنات',
    render: function (host) {
      var MATS = [
        { k: 'النيكوتين', en: 'Nicotine', pg: '٢٧',
          effect: 'مادة قلوّية طبيعية بتتبخّر بحرارة السيجارة، بتوصل للمخ، وهي السبب في إن التدخين عادة صعبة الترك.',
          tag: 'بيسبب الإدمان' },
        { k: 'القطران', en: 'Tar', pg: '٢٧',
          effect: 'سائل لزج بيتكوّن من احتراق المواد الكربوهيدراتية والبروتينية، بيترسب على جدر الحويصلات، وبيغيّر لون الرئة للداكن أو الأسود.',
          tag: 'بيترسب في الرئة' },
        { k: 'أول أكسيد الكربون', en: 'CO', pg: '٢٧',
          effect: 'غاز سام ناتج عن الاحتراق غير التام، بيقلل قدرة الدم على إمداد الجسم بالأكسجين.',
          tag: 'بيخنق الدم' },
        { k: 'الغازات المهيّجة', en: 'NO · NO₂ · NH₃', pg: '٢٧',
          effect: 'أكاسيد النيتروجين والأمونيا؛ غازات بتُهيّج الجهاز التنفسي.',
          tag: 'بتهيّج التنفس' },
        { k: 'العناصر المعدنية الثقيلة', en: 'Cd · Pb · Zn', pg: '٢٧',
          effect: 'عناصر معدنية سامة موجودة في التبغ، منها الكادميوم والرصاص والخارصين.',
          tag: 'معادن سامة' },
        { k: 'العناصر المشعة', en: 'Polonium-210', pg: '٢٧',
          effect: 'كميات قليلة من عناصر مشعة زي البولونيوم-٢١٠، بتتراكم في خلايا الرئة وبتتلف الحمض النووي DNA وبتزيد خطر الأورام.',
          tag: 'إشعاع في الرئة' }
      ];
      var SLOT_ORDER = [1, 4, 0, 5, 2, 3];

      var h = '<h3 class="azl3-title">إيه اللي جوه دخان السيجارة؟ <span class="azl3-pg">ص ٢٧</span></h3>' +
        '<p class="azl3-lead">أوراق التبغ فيها على الأقل أربع مجموعات من المواد. اسحبي كل مادة على الضرر اللي بتعمله.</p>' +
        '<div class="azl3-figs" style="margin-bottom:14px;grid-template-columns:repeat(3,minmax(0,1fr))">' +
          fig('f4-dry-leaves.jpg', 'شكل (٤): أوراق التبغ الجافة', '٢٧') +
          fig('f5-cig-content.jpg', 'شكل (٥): مكوّنات السيجارة', '٢٧') +
          fig('f1-tobacco-plant.jpg', 'شكل (١): نبات التبغ', '٢٦') +
        '</div>' +
        '<div class="azl3-grid azl3-g2">' +
          '<div id="azl3-mat-pool" class="azl3-grid" style="align-content:start"></div>' +
          '<div id="azl3-mat-slots" class="azl3-grid" style="align-content:start"></div>' +
        '</div>' +
        '<div class="azl3-fb" id="azl3-mat-fb"></div>';
      host.innerHTML = h;

      var pool = host.querySelector('#azl3-mat-pool');
      var slots = host.querySelector('#azl3-mat-slots');
      var fb = host.querySelector('#azl3-mat-fb');
      var done = 0, picked = null;

      SLOT_ORDER.forEach(function (i) {
        var m = MATS[i];
        var s = el('div', 'azl3-drop');
        s.setAttribute('data-drop', 'mat-' + i);
        s.dataset.answer = String(i);
        s.style.padding = '11px 13px';
        s.style.fontSize = '13px';
        s.style.lineHeight = '1.75';
        s.innerHTML = '<span style="color:#8a9490;font-size:11.5px;display:block;margin-bottom:3px">' + esc(m.tag) + '</span>' +
          '<span style="color:#b3bcb7">اسحبي المادة المناسبة هنا</span>';
        slots.appendChild(s);
      });

      [2, 5, 1, 4, 0, 3].forEach(function (i) {
        var m = MATS[i];
        var tile = el('div', 'azl3-tile');
        tile.innerHTML = '<span class="k">' + esc(m.k) + '</span>' +
          '<span class="v azl3-ltr" dir="ltr" style="direction:ltr;unicode-bidi:isolate">' + esc(m.en) + '</span>';

        function accept(zone) {
          if (zone.dataset.answer !== String(i)) {
            zone.classList.add('is-bad');
            setTimeout(function () { zone.classList.remove('is-bad'); }, 420);
            fb.className = 'azl3-fb bad show';
            fb.textContent = 'لأ — «' + m.k + '» مش هو ده ضرره. اقرئي الوصف تاني وجرّبي.';
            return;
          }
          zone.classList.remove('is-over');
          zone.classList.add('is-filled');
          zone.innerHTML = '<span style="color:#0c3a2d;font-weight:700;display:block;margin-bottom:3px">' + esc(m.k) +
            ' <span class="azl3-ltr" dir="ltr" style="direction:ltr;unicode-bidi:isolate;color:#2f7d5d;font-size:11.5px">' + esc(m.en) + '</span>' +
            ' <span class="azl3-pg">ص ' + esc(m.pg) + '</span></span>' + esc(m.effect);
          tile.classList.add('is-locked');
          tile.style.display = 'none';
          tile.classList.remove('is-picked');
          if (picked === tile) picked = null;
          done++;
          fb.className = 'azl3-fb ok show';
          fb.textContent = 'صح. ' + m.k + ': ' + m.effect;
          if (done === MATS.length) {
            fb.textContent = 'تمام — الستة اتظبطوا. دي كل المواد اللي بتدخل مع الدخان.';
            markDone(2);
          }
        }
        tile.addEventListener('click', function () {
          if (tile.classList.contains('is-locked')) return;
          if (picked === tile) { tile.classList.remove('is-picked'); picked = null; return; }
          if (picked) picked.classList.remove('is-picked');
          picked = tile; tile.classList.add('is-picked');
        });
        makeDrag(tile, i, function (zone) { accept(zone); });
        tile.__accept = accept;
        pool.appendChild(tile);
      });

      slots.addEventListener('click', function (ev) {
        var z = ev.target.closest ? ev.target.closest('[data-drop]') : null;
        if (!z || !picked || z.classList.contains('is-filled')) return;
        picked.__accept(z);
      });

      host.querySelector('#azl3-mat-pool').addEventListener('click', function () {});
    }
  });

  /* --------------------- ٣ · من السيجارة للرئة: رتّبي --------------------- */
  STEPS.push({
    chip: 'المراحل',
    render: function (host) {
      var STAGES = [
        { k: 'التبخير (التطاير)', d: 'بتتبخر بعض المعادن الثقيلة والعناصر المشعة، وتتحول لغازات، أو تلتزق بجزيئات القطران الدقيقة.' },
        { k: 'الاستنشاق', d: 'ذرات العناصر المشعة بتدخل الرئتين وبتترسب في تفرعات الشعب الهوائية.' },
        { k: 'التراكم الإشعاعي', d: 'تراكم العناصر المشعة في خلايا الرئة بيتلف الحمض النووي DNA، وبيزيد خطر الأورام السرطانية.' },
        { k: 'الرماد', d: 'الرماد المتخلف بيحتوي على المعادن غير المتطايرة زي الكالسيوم والبوتاسيوم، وده اللي بيدي الرماد لونه الأبيض.' }
      ];
      host.innerHTML =
        '<h3 class="azl3-title">رحلة الدخان جوه جسمك <span class="azl3-pg">ص ٢٧</span></h3>' +
        '<p class="azl3-lead">الكتاب بيقسّم العملية لأربع مراحل. اسحبي كل مرحلة على مكانها الصح بالترتيب من ١ لـ ٤.</p>' +
        '<div class="azl3-grid" id="azl3-stage-slots" style="grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin-bottom:14px"></div>' +
        '<div class="azl3-grid azl3-g2" id="azl3-stage-pool" style="align-content:start"></div>' +
        '<div class="azl3-fb" id="azl3-stage-fb"></div>' +
        note('كل مرحلة بتحصل في مكان مختلف: الأول تبخير في الحرارة، بعدين استنشاق، بعدين تراكم في الخلايا، وأخيرًا رماد بيفضل في الفلتر وفي رئة المدخن.', '٢٧');

      var slots = host.querySelector('#azl3-stage-slots');
      var pool = host.querySelector('#azl3-stage-pool');
      var fb = host.querySelector('#azl3-stage-fb');
      var done = 0, picked = null;

      STAGES.forEach(function (s, i) {
        var z = el('div', 'azl3-drop');
        z.setAttribute('data-drop', 'stage-' + i);
        z.dataset.answer = String(i);
        z.style.padding = '10px';
        z.style.textAlign = 'center';
        z.style.minHeight = '86px';
        z.innerHTML = '<div style="font-size:22px;color:#c8a53c;font-weight:700;line-height:1">' + ['١', '٢', '٣', '٤'][i] + '</div>' +
          '<div style="font-size:11.5px;color:#b3bcb7;margin-top:6px">اسحبي هنا</div>';
        slots.appendChild(z);
      });

      [2, 0, 3, 1].forEach(function (i) {
        var s = STAGES[i];
        var tile = el('div', 'azl3-tile');
        tile.innerHTML = '<span class="k">' + esc(s.k) + '</span><span class="v">مرحلة</span>';
        function accept(zone) {
          if (zone.dataset.answer !== String(i)) {
            zone.classList.add('is-bad');
            setTimeout(function () { zone.classList.remove('is-bad'); }, 420);
            fb.className = 'azl3-fb bad show';
            fb.textContent = 'الترتيب مش صح كده. فكّري: إيه أول حاجة بتحصل للحرارة؟';
            return;
          }
          zone.classList.remove('is-over');
          zone.classList.add('is-filled');
          zone.innerHTML = '<div style="font-size:20px;color:#2f7d5d;font-weight:700;line-height:1">' + ['١', '٢', '٣', '٤'][i] + '</div>' +
            '<div style="font-size:12.5px;font-weight:700;color:#0c3a2d;margin-top:5px">' + esc(s.k) + '</div>';
          tile.classList.add('is-locked'); tile.style.display = 'none'; tile.classList.remove('is-picked');
          if (picked === tile) picked = null;
          done++;
          fb.className = 'azl3-fb ok show';
          fb.innerHTML = '<b>' + esc(s.k) + ':</b> ' + esc(s.d);
          if (done === STAGES.length) {
            fb.className = 'azl3-fb ok show';
            fb.innerHTML = '<b>ترتيب صح ✓</b> التبخير ← الاستنشاق ← التراكم الإشعاعي ← الرماد. ده اللي الكتاب بيسميه مراحل وصول العناصر المشعة للرئة. <span class="azl3-pg">ص ٢٧</span>';
            markDone(3);
          }
        }
        tile.addEventListener('click', function () {
          if (tile.classList.contains('is-locked')) return;
          if (picked === tile) { tile.classList.remove('is-picked'); picked = null; return; }
          if (picked) picked.classList.remove('is-picked');
          picked = tile; tile.classList.add('is-picked');
        });
        makeDrag(tile, i, function (z) { accept(z); });
        tile.__accept = accept;
        pool.appendChild(tile);
      });
      slots.addEventListener('click', function (ev) {
        var z = ev.target.closest ? ev.target.closest('[data-drop]') : null;
        if (!z || !picked || z.classList.contains('is-filled')) return;
        picked.__accept(z);
      });
    }
  });

  /* ------------------- ٤ · الرئة والحويصلات: جرّبي وشوفي ------------------- */
  STEPS.push({
    chip: 'الرئة',
    render: function (host) {
      host.innerHTML =
        '<h3 class="azl3-title">إيه اللي بيحصل في الرئة؟ <span class="azl3-pg">ص ٢٨ – ٢٩</span></h3>' +
        '<p class="azl3-lead">اسحبي المؤشر وحددي عدد السجائر في اليوم، وشوفي لون الرئة والحويصلات بيتغيّروا إزاي. بعدين شغّلي عشر سنين قدام.</p>' +
        '<div class="azl3-side">' +
          '<div>' +
            '<div class="azl3-scene">' +
              '<svg viewBox="0 0 360 330" role="img" aria-label="رئتان وحويصلات هوائية"><defs><linearGradient id="azl3-lung" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7c0b9"/><stop offset="1" stop-color="#df8b84"/></linearGradient><linearGradient id="azl3-trachea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8d3cd"/><stop offset="1" stop-color="#d3b6ae"/></linearGradient><filter id="azl3-soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3"/></filter></defs><ellipse cx="160" cy="300" rx="96" ry="12" fill="#0c3a2d" opacity=".08"/><rect x="151" y="16" width="18" height="66" rx="8" fill="url(#azl3-trachea)" stroke="#c9a9a1" stroke-width="1"/><path d="M160 76 L134 100 M160 76 L186 100" stroke="#d3b6ae" stroke-width="9" stroke-linecap="round" fill="none"/><path id="azl3-lung-l" d="M150 92 C118 76 82 100 74 152 C66 204 86 252 122 270 C142 280 152 264 152 238 L152 104 Z" fill="url(#azl3-lung)" stroke="#cf8d86" stroke-width="2" stroke-linejoin="round"/><path id="azl3-lung-r" d="M170 92 C202 76 238 100 246 152 C254 204 234 252 198 270 C178 280 168 264 168 238 L168 104 Z" fill="url(#azl3-lung)" stroke="#cf8d86" stroke-width="2" stroke-linejoin="round"/><path d="M140 112 C112 104 92 126 88 160" stroke="#ffffff" stroke-opacity=".45" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M180 112 C208 104 228 126 232 160" stroke="#ffffff" stroke-opacity=".35" stroke-width="5" fill="none" stroke-linecap="round"/><g id="azl3-tar-l" opacity="0"><circle cx="106" cy="152" r="9" fill="#3b2a1b" filter="url(#azl3-soft)"/><circle cx="124" cy="188" r="11" fill="#2b1f14" filter="url(#azl3-soft)"/><circle cx="102" cy="216" r="8" fill="#3b2a1b" filter="url(#azl3-soft)"/></g><g id="azl3-tar-r" opacity="0"><circle cx="214" cy="152" r="9" fill="#3b2a1b" filter="url(#azl3-soft)"/><circle cx="196" cy="188" r="11" fill="#2b1f14" filter="url(#azl3-soft)"/><circle cx="218" cy="216" r="8" fill="#3b2a1b" filter="url(#azl3-soft)"/></g><rect x="252" y="4" width="102" height="110" rx="12" fill="#fff" stroke="#cfe0d8"/><text x="303" y="20" text-anchor="middle" font-size="9" fill="#6c7c74" font-family="Cairo,Tahoma">الحويصلات الهوائية</text><g id="azl3-alv-normal"><circle cx="270" cy="44" r="7" fill="#f3c9c3" stroke="#dda9a2"/><circle cx="290" cy="40" r="7" fill="#f3c9c3" stroke="#dda9a2"/><circle cx="310" cy="44" r="7" fill="#f3c9c3" stroke="#dda9a2"/><circle cx="330" cy="40" r="7" fill="#f3c9c3" stroke="#dda9a2"/><circle cx="270" cy="68" r="7" fill="#f3c9c3" stroke="#dda9a2"/><circle cx="290" cy="64" r="7" fill="#f3c9c3" stroke="#dda9a2"/><circle cx="310" cy="68" r="7" fill="#f3c9c3" stroke="#dda9a2"/><circle cx="330" cy="64" r="7" fill="#f3c9c3" stroke="#dda9a2"/><circle cx="270" cy="92" r="7" fill="#f3c9c3" stroke="#dda9a2"/><circle cx="290" cy="88" r="7" fill="#f3c9c3" stroke="#dda9a2"/><circle cx="310" cy="92" r="7" fill="#f3c9c3" stroke="#dda9a2"/><circle cx="330" cy="88" r="7" fill="#f3c9c3" stroke="#dda9a2"/></g><g id="azl3-alv-bad" opacity="0"><circle cx="282" cy="52" r="18" fill="#c98b84" stroke="#a96f68"/><circle cx="324" cy="56" r="15" fill="#c98b84" stroke="#a96f68"/><circle cx="302" cy="90" r="19" fill="#b97b74" stroke="#a96f68"/></g></svg>' +
            '</div>' +
            '<div class="azl3-stat" style="margin-top:12px"><span>عدد السجائر في اليوم</span><b id="azl3-cigval">٠</b></div>' +
            '<input id="azl3-cigrange" type="range" min="0" max="20" value="0" step="1" style="width:100%;accent-color:#0c3a2d">' +
            '<div class="azl3-row" style="margin-top:10px">' +
              '<button class="azl3-btn" id="azl3-years">شغّلي ١٠ سنين</button>' +
              '<button class="azl3-btn ghost" id="azl3-rst">رجّعي الرئة طبيعية</button>' +
            '</div>' +
            '<div class="azl3-stat" style="margin-top:14px"><span>سعة التنفس</span><b id="azl3-cap">١٠٠٪</b></div>' +
            '<div class="azl3-meter"><i id="azl3-capbar" style="width:100%;background:linear-gradient(90deg,#2f7d5d,#7fc0a1)"></i></div>' +
          '</div>' +
          '<div>' +
            fig('f9-lungs.jpg', 'شكل (٩): رئتان طبيعيتان مقابل رئتي شخص مدخن', '٢٨') +
            fig('f8-xray.jpg', 'شكل (٨): أشعة رئتي شخص مدخن', '٢٨') +
            fig('f10-alveoli.jpg', 'شكل (١٠): مقارنة الحويصات الطبيعية بالمتضررة', '٢٩') +
            '<div class="azl3-card" style="margin-top:12px"><div class="azl3-note-h" style="margin-bottom:6px">اللي بيحصل <span class="azl3-pg">ص ٢٨</span></div>' +
              '<div style="font-size:13px;line-height:1.9">التدخين بيغيّر لون الرئتين من الوردي الطبيعي للداكن أو الأسود، بسبب ترسّب القطران ودقائق المواد الكيميائية جوه أنسجة الرئة. ومع الوقت الرئة بتفقد مرونتها، ووزنها بيقل، وسعتها بتقل، فبيبقى فيه ضيق تنفس مزمن وسعال مستمر.</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="azl3-card" style="margin-top:16px">' +
          '<div class="azl3-note-h" style="margin-bottom:6px">الانفخام الرئوي <span class="azl3-ltr" dir="ltr" style="direction:ltr;unicode-bidi:isolate">Emphysema</span> <span class="azl3-pg">ص ٢٩</span></div>' +
          '<div style="font-size:13.5px;line-height:1.95">مع استمرار تراكم القطران، بتتكسّر جدر الحويصلات الهوائية، وبتتحول لأكياس صغيرة أو تجاويف كبيرة متهالكة. النتيجة: مساحة السطح المتاحة لتبادل الغازات بتقل، فبيبقى فيه ضيق شديد ومزمن في التنفس، وكمية الأكسجين اللي بتوصل للدم بتقل.</div>' +
        '</div>' +
        '<div class="azl3-fb" id="azl3-lung-fb"></div>';

      var range = host.querySelector('#azl3-cigrange');
      var cigval = host.querySelector('#azl3-cigval');
      var capEl = host.querySelector('#azl3-cap');
      var capbar = host.querySelector('#azl3-capbar');
      var tarL = host.querySelector('#azl3-tar-l');
      var tarR = host.querySelector('#azl3-tar-r');
      var alvN = host.querySelector('#azl3-alv-normal');
      var alvB = host.querySelector('#azl3-alv-bad');
      var lungL = host.querySelector('#azl3-lung-l');
      var lungR = host.querySelector('#azl3-lung-r');
      var fb = host.querySelector('#azl3-lung-fb');
      var years = 0;
      var ARN = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

      function arnum(n) {
        return String(n).split('').map(function (d) { return ARN[+d]; }).join('');
      }
      function paint() {
        var cig = +range.value;
        var load = Math.min(1, (cig / 20) * 0.75 + years / 10 * 0.25);
        cigval.textContent = arnum(cig);
        var a = Math.round(255 - 205 * load), b = Math.round(185 - 140 * load);
        var col = 'rgb(' + a + ',' + Math.round(a * 0.78) + ',' + Math.round(a * 0.75) + ')';
        lungL.setAttribute('fill', load > 0.02 ? col : 'url(#azl3-lung)');
        lungR.setAttribute('fill', load > 0.02 ? col : 'url(#azl3-lung)');
        tarL.setAttribute('opacity', String(Math.min(1, load * 1.6)));
        tarR.setAttribute('opacity', String(Math.min(1, load * 1.6)));
        var cap = Math.round(100 - load * 42);
        capEl.textContent = arnum(cap) + '٪';
        capbar.style.width = cap + '%';
        capbar.style.background = cap > 75 ? 'linear-gradient(90deg,#2f7d5d,#7fc0a1)'
          : cap > 55 ? 'linear-gradient(90deg,#b5892c,#e0bb63)' : 'linear-gradient(90deg,#a8452f,#d8816b)';
        var emph = load > 0.72;
        alvN.setAttribute('opacity', emph ? '0' : '1');
        alvB.setAttribute('opacity', emph ? '1' : '0');
        if (load > 0.3) {
          fb.className = 'azl3-fb show ' + (emph ? 'bad' : 'ok');
          fb.innerHTML = emph
            ? '<b>وصلنا للانفخام الرئوي:</b> جدر الحويصلات اتكسرت وبقت أكياس كبيرة متهالكة، ومساحة تبادل الغازات قلّت. <span class="azl3-pg">ص ٢٩</span>'
            : 'القطران بدأ يترسب على جدر الحويصلات، ولون الرئة بيتحوّل للداكن. كمّلي وشوفي بعد سنين. <span class="azl3-pg">ص ٢٨</span>';
        } else {
          fb.className = 'azl3-fb';
        }
        if (load > 0.3 && emph) markDone(4);
      }
      range.addEventListener('input', function () { years = 0; paint(); });
      host.querySelector('#azl3-years').addEventListener('click', function () {
        if (+range.value === 0) range.value = 10;
        var t = 0;
        var iv = setInterval(function () {
          t += 0.1; years = Math.min(10, years + 0.4);
          paint();
          if (years >= 10) { clearInterval(iv); markDone(4); }
        }, 90);
      });
      host.querySelector('#azl3-rst').addEventListener('click', function () {
        range.value = 0; years = 0; paint();
      });
      paint();
    }
  });

/*__PART4__*/
  /* ------------------- ٥ · الدم والقلب: نافسي الأكسجين ------------------- */
  STEPS.push({
    chip: 'الدم والقلب',
    render: function (host) {
      host.innerHTML =
        '<h3 class="azl3-title">الدم والقلب <span class="azl3-pg">ص ٢٩</span></h3>' +
        '<p class="azl3-lead">أول أكسيد الكربون بينافس الأكسجين على الهيموجلوبين. اسحبي جزيئات الغاز على الدم وشوفي الأكسجين بيقل إزاي، وبعدين شوفي النيكوتين بيعمل إيه في القلب.</p>' +
        '<div class="azl3-grid azl3-g2">' +
          '<div class="azl3-card">' +
            '<div class="azl3-note-h" style="margin-bottom:8px">١) أول أكسيد الكربون <span class="azl3-ltr" dir="ltr" style="direction:ltr;unicode-bidi:isolate">CO</span> + الهيموجلوبين</div>' +
            '<div class="azl3-scene" style="background:linear-gradient(180deg,#fdf3f2,#f8e7e4)">' +
              '<svg viewBox="0 0 300 190" role="img" aria-label="وعاء دموي وهيموجلوبين">' +
                '<defs><linearGradient id="azl3-vessel" x1="0" y1="0" x2="0" y2="1">' +
                  '<stop offset="0" stop-color="#e7a8a2"/><stop offset=".5" stop-color="#d98d86"/><stop offset="1" stop-color="#c3736c"/></linearGradient></defs>' +
                '<rect x="14" y="46" width="272" height="98" rx="49" fill="url(#azl3-vessel)" stroke="#b25f57" stroke-width="2"/>' +
                '<rect x="26" y="58" width="248" height="74" rx="37" fill="#fdeceb"/>' +
                '<g id="azl3-hb">' +
                  '<circle cx="70" cy="95" r="17" fill="#c94b3d" stroke="#a53a2e"/><circle cx="126" cy="95" r="17" fill="#c94b3d" stroke="#a53a2e"/>' +
                  '<circle cx="182" cy="95" r="17" fill="#c94b3d" stroke="#a53a2e"/><circle cx="238" cy="95" r="17" fill="#c94b3d" stroke="#a53a2e"/>' +
                '</g>' +
                '<text x="70" y="100" text-anchor="middle" font-size="10" fill="#fff" font-family="Tahoma">O₂</text>' +
                '<text x="126" y="100" text-anchor="middle" font-size="10" fill="#fff" font-family="Tahoma">O₂</text>' +
                '<text x="182" y="100" text-anchor="middle" font-size="10" fill="#fff" font-family="Tahoma">O₂</text>' +
                '<text x="238" y="100" text-anchor="middle" font-size="10" fill="#fff" font-family="Tahoma">O₂</text>' +
                '<text x="150" y="176" text-anchor="middle" font-size="11" fill="#8e3a28" font-family="Tahoma">وعاء دموي — كرات الدم الحمراء</text>' +
              '</svg>' +
            '</div>' +
            '<div class="azl3-row" style="margin-top:10px;justify-content:center">' +
              '<div class="azl3-tile azl3-drag" id="azl3-co-tile" style="max-width:190px">' +
                '<span class="k azl3-ltr" dir="ltr" style="direction:ltr;unicode-bidi:isolate">CO</span><span class="v">اسحبي على الوعاء</span></div>' +
            '</div>' +
            '<div class="azl3-stat" style="margin-top:12px"><span>نسبة الأكسجين المحمول في الدم</span><b id="azl3-o2">٩٨٪</b></div>' +
            '<div class="azl3-meter"><i id="azl3-o2bar" style="width:98%;background:linear-gradient(90deg,#2f7d5d,#7fc0a1)"></i></div>' +
            '<div class="azl3-hint" id="azl3-co-hint" style="margin-top:8px">لسه مفيش غاز. اسحبي أول جزيء.</div>' +
          '</div>' +
          '<div class="azl3-card">' +
            '<div class="azl3-note-h" style="margin-bottom:8px">٢) النيكوتين والقلب</div>' +
            '<div class="azl3-scene" style="background:linear-gradient(180deg,#f7f2fb,#efe6f7)">' +
              '<svg viewBox="0 0 300 190" role="img" aria-label="قلب وشريان">' +
                '<ellipse cx="150" cy="172" rx="92" ry="10" fill="#0c3a2d" opacity=".08"/>' +
                '<g id="azl3-heart">' +
                  '<path d="M150 60 c14 -26 56 -18 56 14 c0 26 -30 46 -56 66 c-26 -20 -56 -40 -56 -66 c0 -32 42 -40 56 -14 z" fill="#c94b3d" stroke="#a53a2e" stroke-width="2"/>' +
                  '<path d="M128 74 c10 -10 26 -6 26 8" fill="none" stroke="#f1b6ae" stroke-width="4" stroke-linecap="round"/>' +
                '</g>' +
                '<rect x="212" y="52" width="52" height="26" rx="13" fill="#e7a8a2" stroke="#b25f57" stroke-width="2"/>' +
                '<rect id="azl3-lumen" x="212" y="58" width="52" height="14" rx="7" fill="#fdeceb"/>' +
                '<text x="238" y="98" text-anchor="middle" font-size="10" fill="#6c7c74" font-family="Tahoma">الشريان</text>' +
              '</svg>' +
            '</div>' +
            '<div class="azl3-row" style="margin-top:10px;justify-content:center">' +
              '<div class="azl3-tile azl3-drag" id="azl3-nic-tile" style="max-width:210px">' +
                '<span class="k">النيكوتين</span><span class="v">اسحبيه على القلب</span></div>' +
            '</div>' +
            '<div class="azl3-stat" style="margin-top:12px"><span>معدل ضربات القلب</span><b id="azl3-hr">٧٢ / دقيقة</b></div>' +
            '<div class="azl3-meter"><i id="azl3-hrbar" style="width:48%;background:linear-gradient(90deg,#b5892c,#e0bb63)"></i></div>' +
            '<div class="azl3-hint" id="azl3-nic-hint" style="margin-top:8px">القلب لسه في راحته.</div>' +
          '</div>' +
        '</div>' +
        note('<b>اللي بيحصل (ص ٢٩):</b> أول أكسيد الكربون الناتج عن التدخين بيتربط بالهيموجلوبين أسرع بكتير من الأكسجين، فبتقل نسبة الأكسجين المحمولة في الدم. والنيكوتين بيزيد من معدل ضربات القلب وضغط الدم، وبيضيّق الأوعية الدموية، فالخطر بيزيد على القلب والشرايين.' +
          '<div style="margin-top:8px;font-size:12.5px">وباقي الأجهزة كمان بتتأثر: الجهاز العصبي (توتر واضطرابات نوم وتأثير على التركيز، خاصة عند المراهقين)، والخصوبة عند الجنسين، والمناعة والمظهر (شحوب الجلد وتساقط الشعر).</div>', '٢٩') +
        '<div class="azl3-figs" style="margin-top:12px">' +
          fig('f11-artery.jpg', 'شكل (١١): ضيق الأوعية الدموية الناتج عن التدخين', '٢٩') +
          fig('f12-craving.jpg', 'شكل (١٢): النيكوتين بيوصل للمخ بسرعة، والتأثير بيزول بسرعة فبيتكرر التدخين', '٣٠') +
        '</div>';

      var hb = host.querySelector('#azl3-hb');
      var o2 = host.querySelector('#azl3-o2');
      var o2bar = host.querySelector('#azl3-o2bar');
      var coHint = host.querySelector('#azl3-co-hint');
      var coTile = host.querySelector('#azl3-co-tile');
      var zoneCo = host.querySelector('.azl3-scene');
      var O2 = ['٩٨٪', '٩٢٪', '٨٥٪', '٧٧٪', '٧٠٪'];
      var nco = 0;

      function bindCO() {
        if (nco >= 4) return;
        var circles = hb.querySelectorAll('circle');
        var texts = hb.parentNode.querySelectorAll('text');
        var c = circles[nco];
        c.setAttribute('fill', '#4a4a4a');
        c.setAttribute('stroke', '#2b2b2b');
        texts[nco].textContent = 'CO';
        nco++;
        o2.textContent = O2[nco];
        var pct = [98, 92, 85, 77, 70][nco];
        o2bar.style.width = pct + '%';
        o2bar.style.background = pct > 85 ? 'linear-gradient(90deg,#2f7d5d,#7fc0a1)'
          : pct > 75 ? 'linear-gradient(90deg,#b5892c,#e0bb63)' : 'linear-gradient(90deg,#a8452f,#d8816b)';
        coHint.textContent = nco < 4
          ? 'الغاز بياخد مكان الأكسجين على الهيموجلوبين. باقي ' + (4 - nco) + ' أماكن. اسحبي تاني.'
          : 'الدم بقى شايل أول أكسيد الكربون بدل الأكسجين، فأنسجة الجسم كلها بتتخنق بالأكسجين.';
        if (nco === 4) markDone(5);
      }
      var bloodZone = host.querySelectorAll('.azl3-scene')[0];
      bloodZone.setAttribute('data-drop', 'co');
      makeDrag(coTile, 1, function () { bindCO(); });
      coTile.addEventListener('click', function () { bindCO(); });

      var nicTile = host.querySelector('#azl3-nic-tile');
      var heart = host.querySelector('#azl3-heart');
      var hr = host.querySelector('#azl3-hr');
      var hrbar = host.querySelector('#azl3-hrbar');
      var lumen = host.querySelector('#azl3-lumen');
      var nicHint = host.querySelector('#azl3-nic-hint');
      var nicDone = false;
      function pulse() {
        heart.style.transformOrigin = '150px 100px';
        heart.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.08)' }, { transform: 'scale(1)' }],
          { duration: 620, iterations: 6 });
        setTimeout(function () {
          hr.textContent = '٩٥ / دقيقة';
          hrbar.style.width = '78%';
          hrbar.style.background = 'linear-gradient(90deg,#a8452f,#d8816b)';
          lumen.setAttribute('height', '7');
          lumen.setAttribute('y', '61.5');
          nicHint.textContent = 'النيكوتين زوّد ضربات القلب وضيّق الشريان. لو ده بيحصل كل سيجارة، القلب مش هيلحق يرتاح.';
        }, 2400);
      }
      var heartZone = host.querySelectorAll('.azl3-scene')[1];
      heartZone.setAttribute('data-drop', 'nic');
      makeDrag(nicTile, 1, function () {
        if (nicDone) return;
        nicDone = true; nicTile.classList.add('is-locked'); nicTile.style.opacity = '.5';
        pulse();
        markDone(5);
      });
      nicTile.addEventListener('click', function () {
        if (nicDone) return;
        nicDone = true; nicTile.classList.add('is-locked'); nicTile.style.opacity = '.5';
        pulse();
        markDone(5);
      });
    }
  });

  /* ---------------- ٦ · الأنواع والتعرّض: صنّفي وصحّحي ---------------- */
  STEPS.push({
    chip: 'الأنواع',
    render: function (host) {
      var CASES = [
        { id: 'X', t: 'شخص (X) بيدخّن سيجارة، وبينفث الدخان في الهوا.', a: 'مباشر',
          why: 'اللي بيدخّن بنفسه وبيستنشق الدخان الناتج عن احتراق التبغ أو الرذاذ المنبعث من الأجهزة الإلكترونية — ده تدخين مباشر.' },
        { id: 'Y', t: 'شخص (Y) غير مدخّن، قاعد جنب شخص تاني بيدخّن وبيستنشق الدخان.', a: 'سلبي',
          why: 'استنشاق غير المدخنين لدخان المدخن أو الدخان المتصاعد من طرف السيجارة المشتعلة — ده تدخين سلبي.' },
        { id: 'Z', t: 'شخص (Z) بيستخدم جهازًا إلكترونيًا للتدخين، وبينفث الرذاذ (البخار).', a: 'إلكتروني',
          why: 'جهاز بيسخّن سائل فيه نيكوتين — ده التدخين الإلكتروني.' }
      ];
      host.innerHTML =
        '<h3 class="azl3-title">أنواع التدخين ومين اللي بيتأثر <span class="azl3-pg">ص ٣١ – ٣٢</span></h3>' +
        '<p class="azl3-lead">نشاط الكتاب بيعرض تلات مواقف. اسحبي كل موقف على نوعه الصح، وبعدها صحّحي العبارة الشائعة اللي في آخر الدرس.</p>' +
        '<div class="azl3-grid azl3-g3" id="azl3-case-zones" style="margin-bottom:12px"></div>' +
        '<div class="azl3-grid" id="azl3-case-pool" style="gap:10px"></div>' +
        '<div class="azl3-fb" id="azl3-case-fb"></div>' +
        '<div class="azl3-card" style="margin-top:16px">' +
          '<div class="azl3-note-h" style="margin-bottom:8px">صحّحي العبارة <span class="azl3-pg">ص ٣١</span></div>' +
          '<div style="font-size:14px;line-height:1.9;margin-bottom:10px">«التدخين الإلكتروني أقل ضررًا من التدخين التقليدي.»</div>' +
          '<div class="azl3-row"><button class="azl3-btn ghost" data-fix="1">صح</button>' +
          '<button class="azl3-btn ghost" data-fix="0">خطأ</button></div>' +
          '<div class="azl3-fb" id="azl3-fix-fb"></div>' +
        '</div>' +
        '<div class="azl3-figs" style="margin-top:14px">' +
          fig('f7-poster.jpg', 'شكل (٧): ملصق وزارة الصحة المصرية — «التبغ يقتل أكثر من ٨ ملايين شخص كل عام»', '٢٨') +
          fig('f13-butts.jpg', 'شكل (١٣): أعقاب السجائر من أكثر النفايات انتشارًا، وفيها مواد كيميائية ضارة بتتسرب للتربة والمياه', '٣٠') +
        '</div>' +
        note('<b>خطر على غير المدخنين (ص ٣٢):</b> اللي بيستنشق دخان المدخن أو الدخان المتصاعد من طرف السيجارة المشتعلة بيتعرض لتركيزات أعلى من الغازات السامة والمسرطنة، فبيبقى عرضة لنفس أمراض القلب والجهاز التنفسي.', '٣٢');

      var zones = host.querySelector('#azl3-case-zones');
      var pool = host.querySelector('#azl3-case-pool');
      var fb = host.querySelector('#azl3-case-fb');
      var TYPES = ['مباشر', 'سلبي', 'إلكتروني'];
      var filled = 0, picked = null;

      TYPES.forEach(function (t) {
        var z = el('div', 'azl3-drop');
        z.setAttribute('data-drop', 'type-' + t);
        z.dataset.answer = t;
        z.style.padding = '14px 10px';
        z.style.textAlign = 'center';
        z.style.fontWeight = '700';
        z.style.color = '#0c3a2d';
        z.innerHTML = t + '<div style="font-size:11.5px;font-weight:400;color:#b3bcb7;margin-top:6px">اسحبي الموقف هنا</div>';
        zones.appendChild(z);
      });

      [1, 2, 0].forEach(function (i) {
        var c = CASES[i];
        var tile = el('div', 'azl3-tile');
        tile.style.padding = '12px 14px';
        tile.innerHTML = '<span class="k" style="font-weight:400;font-size:13.5px;line-height:1.8">' + esc(c.t) + '</span>';
        function accept(zone) {
          if (zone.dataset.answer !== c.a) {
            zone.classList.add('is-bad');
            setTimeout(function () { zone.classList.remove('is-bad'); }, 420);
            fb.className = 'azl3-fb bad show';
            fb.textContent = 'لأ، الموقف ده مش ' + zone.dataset.answer + '. اقراه تاني.';
            return;
          }
          zone.classList.remove('is-over'); zone.classList.add('is-filled');
          zone.innerHTML = zone.dataset.answer + '<div style="font-size:11.5px;font-weight:400;color:#2f7d5d;margin-top:6px">✓ ' + esc(c.id) + '</div>';
          tile.classList.add('is-locked'); tile.style.display = 'none'; tile.classList.remove('is-picked');
          if (picked === tile) picked = null;
          filled++;
          fb.className = 'azl3-fb ok show';
          fb.innerHTML = '<b>' + esc(c.id) + ' = ' + esc(c.a) + '.</b> ' + esc(c.why);
          if (filled === 3) {
            fb.innerHTML = '<b>تمام.</b> مهما اختلف الشكل، كلها بتوصل نفس المواد للجسم: النيكوتين والقطران ومواد سامة. <span class="azl3-pg">ص ٣١</span>';
          }
        }
        tile.addEventListener('click', function () {
          if (tile.classList.contains('is-locked')) return;
          if (picked === tile) { tile.classList.remove('is-picked'); picked = null; return; }
          if (picked) picked.classList.remove('is-picked');
          picked = tile; tile.classList.add('is-picked');
        });
        makeDrag(tile, i, function (z) { accept(z); });
        tile.__accept = accept;
        pool.appendChild(tile);
      });
      zones.addEventListener('click', function (ev) {
        var z = ev.target.closest ? ev.target.closest('[data-drop]') : null;
        if (!z || !picked || z.classList.contains('is-filled')) return;
        picked.__accept(z);
      });

      var fixFb = host.querySelector('#azl3-fix-fb');
      Array.prototype.forEach.call(host.querySelectorAll('[data-fix]'), function (b) {
        b.addEventListener('click', function () {
          var isTrue = b.getAttribute('data-fix') === '1';
          if (isTrue) {
            fixFb.className = 'azl3-fb bad show';
            fixFb.innerHTML = 'لأ — الكتاب بيقول العكس. <b>التدخين الإلكتروني مش أقل ضررًا:</b> الاتنين بيسببوا أضرارًا مباشرة للرئتين والقلب، والنسبة المرتفعة من النيكوتين في الإلكتروني بتؤدي لسرعة الإدمان، وقد تؤدي لاضطرابات حادة في وظائف القلب والجهاز العصبي. <span class="azl3-pg">ص ٣١</span>';
          } else {
            fixFb.className = 'azl3-fb ok show';
            fixFb.innerHTML = 'صح، العبارة <b>خطأ</b>. التدخين الإلكتروني مش أقل ضررًا من التقليدي؛ الاتنين بيسببوا أضرارًا مباشرة للرئتين والقلب، والنيكوتين فيه بسرعة إدمان واضطرابات حادة في القلب والجهاز العصبي. <span class="azl3-pg">ص ٣١</span>';
            markDone(6);
          }
        });
      });
    }
  });

  /* ---------------- ٧ · الوقاية والتقييم: خطّطي وحلّي ---------------- */
  STEPS.push({
    chip: 'الوقاية والتقييم',
    render: function (host) {
      var WAYS = [
        'تعلّمي تقولي «لا» لأي شخص بيعرض عليك التدخين.',
        'اختاري أصدقاء إيجابيين، وابعدي عن اللي بيشجعوا على التدخين.',
        'اشغلي وقتك بأنشطة مفيدة: الرياضة أو القراءة أو الهوايات.',
        'ابعدي عن الأماكن اللي بينتشر فيها الدخان، تحمي نفسك من التدخين السلبي.',
        'لو حسّيتي بضغط من حد، اتكلمي مع والدك أو والدتك أو المعلم.',
        'اعرفي أضرار التدخين أكتر، فالمعرفة بتزوّد قدرتك على تجنبه.'
      ];
      var QS = [
        { q: 'أي المواد التالية تسبب إدمان تدخين السجائر؟', o: ['القطران', 'النيكوتين', 'بخار الماء', 'الأكسجين'], a: 1,
          why: 'النيكوتين هو المادة اللي بتوصل للمخ بسرعة وبتخلي التدخين عادة صعبة الترك (ص ٢٧).' },
        { q: 'أي الغازات التالية إذا تم استنشاقه يقلل من قدرة الدم على نقل الأكسجين؟', o: ['ثاني أكسيد الكربون', 'النيتروجين', 'أول أكسيد الكربون', 'الأكسجين'], a: 2,
          why: 'أول أكسيد الكربون بيتربط بالهيموجلوبين أسرع من الأكسجين فبتقل كمية الأكسجين المحمولة (ص ٢٧، ٢٩).' },
        { q: 'تتلف جدران الحويصلات الهوائية وتقلل مساحة السطح المتاحة لتبادل الغازات نتيجة تراكم مادة ......', o: ['النيكوتين', 'القطران', 'الرصاص', 'الرماد'], a: 1,
          why: 'القطران سائل لزج بيترسب على جدر الحويصلات، ومع استمراره بتتكسّر الجدر ويحدث الانفخام الرئوي (ص ٢٧–٢٩).' },
        { q: 'ما أعضاء الجسم التي تتضرر مباشرة بالتدخين وتؤثر سلبًا على صحة الإنسان ونشاطه؟', o: ['الرئتان', 'الأسنان', 'العظام', 'الأظافر'], a: 0,
          why: 'الرئتان أول ما يستقبل الدخان، وبيحصل تغيّر في لونهما ومرونتهما وسعتهما (ص ٢٨).' },
        { q: 'تكمن خطورة تدخين التبغ في أنه ......', o: ['ينتج مواد سامة ومسرطنة', 'يزيد كمية الأكسجين في الدم', 'يحسن عمل الرئتين', 'يقلل تلوث الهواء'], a: 0,
          why: 'احتراق التبغ بينتج عدة آلاف من المواد الكيميائية، معظمها غازات سامة ومواد مسرطنة (ص ٢٨).' },
        { q: 'أي العناصر التالية يعد مشعًا ويتسرب إلى الرئتين مع تدخين السجائر؟', o: ['الكادميوم', 'الرصاص', 'البولونيوم', 'الخارصين'], a: 2,
          why: 'البولونيوم-٢١٠ عنصر مشع بيتراكم في خلايا الرئة وبيتلف الحمض النووي (ص ٢٧).' }
      ];

      host.innerHTML =
        '<h3 class="azl3-title">توقفي... وقيّمي نفسك <span class="azl3-pg">ص ٣٢ – ٣٣</span></h3>' +
        '<p class="azl3-lead">أول حاجة: اختاري ٣ طرق للوقاية هتعمليها فعلًا. بعدين حلّي أسئلة تقييم الدرس الستة من الكتاب.</p>' +
        '<div class="azl3-card">' +
          '<div class="azl3-note-h" style="margin-bottom:8px">خطتي للوقاية <span class="azl3-pg">ص ٣٢</span></div>' +
          '<div class="azl3-grid" id="azl3-ways" style="gap:8px"></div>' +
          '<div class="azl3-hint" id="azl3-way-count" style="margin-top:8px">اختاري ٣ (٠/٣)</div>' +
        '</div>' +
        '<div class="azl3-card" style="margin-top:16px" id="azl3-quiz-card">' +
          '<div class="azl3-note-h" style="margin-bottom:10px">أسئلة تقييم الدرس <span class="azl3-pg">ص ٣٣</span></div>' +
          '<div id="azl3-quiz"></div>' +
        '</div>' +
        note('<b>الدرس خلص.</b> الإقلاع يبدأ بقرار شخصي واعي؛ وكل ما زادت معرفتك بأضرار التدخين، زادت قدرتك على تجنبه وعلى مساعدة اللي حواليك.', '٣٢', 'خُلاصة');

      var ways = host.querySelector('#azl3-ways');
      var wc = host.querySelector('#azl3-way-count');
      var chosen = 0;
      WAYS.forEach(function (w) {
        var b = el('button', 'azl3-opt');
        b.type = 'button';
        b.innerHTML = '<span class="azl3-check"></span><span class="azl3-otext">' + esc(w) + '</span>';
        b.addEventListener('click', function () {
          if (b.classList.contains('ok')) { b.classList.remove('ok'); chosen--; }
          else {
            if (chosen >= 3) return;
            b.classList.add('ok'); chosen++;
          }
          wc.textContent = 'اختاري ٣ (' + ['٠', '١', '٢', '٣'][chosen] + '/٣)';
          if (chosen === 3) { wc.textContent = 'تمام — دي خطتك للوقاية ✓'; markDone(7); }
        });
        ways.appendChild(b);
      });

      /* الأسئلة */
      var qi = 0, score = 0;
      var quiz = host.querySelector('#azl3-quiz');
      function drawQ() {
        if (qi >= QS.length) {
          quiz.innerHTML = '<div style="font-size:15px;line-height:2">' +
            '<b>نتيجتك: ' + ['٠', '١', '٢', '٣', '٤', '٥', '٦'][score] + ' من ٦</b>' +
            (score === 6 ? ' — كل الأسئلة صح، ممتاز.' : score >= 4 ? ' — كويس، راجعي اللي غلط وارجعي للخطوة بتاعته.' : ' — راجعي الدرس تاني، وابدئي من الخطوة اللي فيها المعلومة.') +
            '</div><button class="azl3-btn ghost" id="azl3-again" style="margin-top:10px">حلّي تاني</button>';
          quiz.querySelector('#azl3-again').addEventListener('click', function () {
            qi = 0; score = 0; drawQ();
          });
          return;
        }
        var q = QS[qi];
        var h = '<div class="azl3-hint" style="margin-bottom:6px">سؤال ' + ['١', '٢', '٣', '٤', '٥', '٦'][qi] + ' من ٦</div>' +
          '<div style="font-size:14.5px;font-weight:700;line-height:1.8;margin-bottom:10px">' + esc(q.q) + '</div>' +
          '<div id="azl3-qopts"></div><div class="azl3-fb" id="azl3-qfb"></div>';
        quiz.innerHTML = h;
        var opts = quiz.querySelector('#azl3-qopts');
        var qfb = quiz.querySelector('#azl3-qfb');
        var locked = false;
        q.o.forEach(function (o, k) {
          var b = el('button', 'azl3-opt');
          b.type = 'button';
          b.innerHTML = '<span class="azl3-mark">' + ['أ', 'ب', 'ج', 'د'][k] + '</span><span class="azl3-otext">' + esc(o) + '</span>';
          b.addEventListener('click', function () {
            if (locked) return;
            locked = true;
            if (k === q.a) {
              b.classList.add('ok'); score++;
              qfb.className = 'azl3-fb ok show'; qfb.textContent = 'صح. ' + q.why;
            } else {
              b.classList.add('bad');
              Array.prototype.forEach.call(opts.children, function (x, j) { if (j === q.a) x.classList.add('ok'); });
              qfb.className = 'azl3-fb bad show'; qfb.textContent = 'الإجابة الصح: ' + q.o[q.a] + '. ' + q.why;
            }
            var next = el('button', 'azl3-btn', qi === QS.length - 1 ? 'شوفي النتيجة' : 'السؤال اللي بعده');
            next.style.marginTop = '10px';
            next.addEventListener('click', function () { qi++; drawQ(); });
            quiz.appendChild(next);
          });
          opts.appendChild(b);
        });
      }
      drawQ();
    }
  });

  /* ============================== التركيب ============================== */
  var DONE = {};
  var refreshChips = function () {};
  function markDone(i) { DONE[i] = true; refreshChips(); }

  var HEAD = '<div class="azl3-head">' +
    '<div class="azl3-kicker"><b>العلوم</b> الوحدة الأولى · التفاعلات الكيميائية وآثارها البيئية <b>الدرس الثالث</b></div>' +
    '<h2 class="azl3-h1">التدخين ومخاطره</h2>' +
    '<p class="azl3-sub">٨ خطوات تفاعلية · ص ٢٥ – ٣٣ · كتاب الطالب ٢٠٢٦/٢٠٢٧ · كل معلومة مربوطة بصفحتها</p>' +
    '<div class="azl3-bar"><i id="azl3-prog"></i></div>' +
    '</div>';

  function mount(root) {
    if (!root) return;
    injectCSS();
    DONE = {};
    root.innerHTML = '';
    var wrap = el('div', 'azl3');
    wrap.innerHTML = HEAD +
      '<nav class="azl3-steps" id="azl3-chips"></nav>' +
      '<section class="azl3-stage" id="azl3-stage"></section>' +
      '<footer class="azl3-foot">' +
        '<span class="azl3-hint" id="azl3-foot-hint">ابدئي من الخطوة الأولى، وكل خطوة فيها حاجة تعمليها بإيدك.</span>' +
        '<div class="azl3-row"><button class="azl3-btn ghost" id="azl3-prev">السابق</button>' +
        '<button class="azl3-btn" id="azl3-next">التالي</button></div>' +
      '</footer>';
    root.appendChild(wrap);

    var chips = wrap.querySelector('#azl3-chips');
    var stage = wrap.querySelector('#azl3-stage');
    var prog = wrap.querySelector('#azl3-prog');
    var prev = wrap.querySelector('#azl3-prev');
    var next = wrap.querySelector('#azl3-next');
    var hint = wrap.querySelector('#azl3-foot-hint');
    var idx = 0;

    STEPS.forEach(function (s, i) {
      var b = el('button', 'azl3-chip');
      b.type = 'button';
      b.innerHTML = '<b>' + ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧'][i] + '</b> ' + esc(s.chip) +
        '<span class="azl3-tick" hidden>✓</span>';
      b.addEventListener('click', function () { go(i); });
      chips.appendChild(b);
    });

    refreshChips = function () {
      Array.prototype.forEach.call(chips.children, function (c, i) {
        c.classList.toggle('is-on', i === idx);
        c.classList.toggle('is-done', !!DONE[i]);
        var t = c.querySelector('.azl3-tick');
        if (t) t.hidden = !DONE[i];
      });
      var n = Object.keys(DONE).length;
      prog.style.width = Math.round(n / STEPS.length * 100) + '%';
    };

    function go(i) {
      idx = Math.max(0, Math.min(STEPS.length - 1, i));
      stage.innerHTML = '';
      var box = el('div');
      stage.appendChild(box);
      try { STEPS[idx].render(box); } catch (e) {
        stage.innerHTML = '<p class="azl3-say">حصل خطأ في تحميل الخطوة. اضغطي على «التالي» أو اختاري خطوة تانية.</p>';
      }
      prev.disabled = idx === 0;
      next.textContent = idx === STEPS.length - 1 ? 'خلص الدرس' : 'التالي';
      next.disabled = idx === STEPS.length - 1;
      hint.textContent = DONE[idx] ? 'الخطوة دي خلصت ✓' : 'كمّلي التفاعل اللي في الخطوة دي، وبعدين انتقلي.';
      refreshChips();
      stage.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }

    prev.addEventListener('click', function () { go(idx - 1); });
    next.addEventListener('click', function () { go(idx + 1); });
    go(0);
  }

  NS.widgets[ID] = { id: ID, lesson: 'science:0:2', lessonTitle: 'التدخين ومخاطره', title: 'التدخين ومخاطره — ٨ خطوات تفاعلية', mount: mount };
  NS.widgets[ALIAS] = NS.widgets[ID];

  function auto() {
    var sel = '[data-science-widget="' + ID + '"],[data-science-widget="' + ALIAS + '"]';
    var n = document.querySelectorAll(sel);
    for (var i = 0; i < n.length; i++) {
      if (!n[i].getAttribute('data-azl3-mounted')) {
        n[i].setAttribute('data-azl3-mounted', '1');
        mount(n[i]);
      }
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto); else auto();
  window.AzharScienceLessonU1L3 = { mount: mount, steps: STEPS };

})();
