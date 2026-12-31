/* =====================================================================
   science-touch — لوحة تفاعل بإيد الطالبة، درس درس (العلوم — 10 دروس)
   ---------------------------------------------------------------------
   الفكرة: في كل درس الطالبة بتعمل حاجة بإيدها — تسحب بطاقة وتحطها في مكانها،
   توصّل جهاز في الدايرة، تركّب أجزاء المحرك وتشغّله، تملأ مربع بانيت، ترتّب
   طبقات. وكل حطّة بتصحّح فورًا: صح ← البطاقة تثبت وأخضر، غلط ← ترجع وتقول
   السبب.
   كل الأرقام والمعادلات والأسماء من كتاب العلوم — الثالث الإعدادي — الترم
   الأول 2026/2027 (نفس اللي في المعامل والبنك)، والصفحة بنطاق الدرس بس.
   ملف مستقل: لا مكتبات، ولا تعديل على أي ملف محرك.
   الاستخدام:  <script src="science-touch.js"></script>
               AzharScience.touch['science:0:0'].mount(el)
   ===================================================================== */
(function () {
  'use strict';

  var NS = (window.AzharScience = window.AzharScience || { labs: {}, widgets: {}, touch: {} });
  if (!NS.touch) NS.touch = {};

  var CSS_ID = 'azs-touch-css';
  var CSS = '' +
    '.azt{font-family:inherit;color:inherit}' +
    '.azt-card{background:linear-gradient(180deg,rgba(255,255,255,.07),rgba(255,255,255,.03));border:1px solid rgba(239,220,166,.28);border-radius:16px;padding:16px}' +
    '.azt-head{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;margin:0 0 6px}' +
    '.azt-title{color:#efdca6;font-weight:700;font-size:16px}' +
    '.azt-step{font-size:12px;opacity:.7;border:1px solid rgba(239,220,166,.35);border-radius:999px;padding:2px 9px}' +
    '.azt-sub{margin:0 0 12px;font-size:13px;line-height:1.85;opacity:.85}' +
    '.azt-stage{position:relative;width:100%;border-radius:14px;overflow:hidden;background:radial-gradient(120% 90% at 50% 0%,rgba(239,220,166,.10),rgba(0,0,0,.22));border:1px solid rgba(255,255,255,.10)}' +
    '.azt-stage svg{display:block;width:100%;height:auto}' +
    '.azt-slot{position:absolute;border:2px dashed rgba(239,220,166,.55);border-radius:10px;display:flex;align-items:center;justify-content:center;text-align:center;font-size:12.5px;line-height:1.4;padding:4px;background:rgba(0,0,0,.18);color:rgba(255,255,255,.75);transition:background .15s,border-color .15s,transform .12s;cursor:pointer;overflow:hidden}' +
    '.azt-slot.over{background:rgba(239,220,166,.28);border-color:#efdca6;transform:scale(1.03)}' +
    '.azt-slot.ok{background:rgba(84,180,120,.30);border:2px solid #54b478;border-style:solid;color:#eaffef;font-weight:700}' +
    '.azt-slot.no{background:rgba(200,90,70,.28);border-color:#c85a46;border-style:solid;animation:azt-shake .3s}' +
    '@keyframes azt-shake{0%,100%{transform:translateX(0)}25%{transform:translateX(-4px)}75%{transform:translateX(4px)}}' +
    '.azt-tray{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0 0;min-height:44px}' +
    '.azt-chip{padding:9px 13px;border-radius:11px;border:1px solid rgba(239,220,166,.45);background:linear-gradient(180deg,rgba(239,220,166,.20),rgba(239,220,166,.08));color:inherit;font-family:inherit;font-size:13.5px;font-weight:600;cursor:grab;user-select:none;touch-action:none;box-shadow:0 2px 6px rgba(0,0,0,.25)}' +
    '.azt-chip.sel{border-color:#efdca6;background:rgba(239,220,166,.35);transform:translateY(-1px)}' +
    '.azt-chip.ghost{position:fixed;z-index:9999;pointer-events:none;opacity:.95;transform:translate(-50%,-50%) rotate(-2deg)}' +
    '.azt-chip.used{opacity:.25;pointer-events:none}' +
    '.azt-feed{margin:12px 0 0;font-size:13.5px;line-height:1.9;min-height:24px}' +
    '.azt-feed.ok{color:#8ee0aa}' +
    '.azt-feed.no{color:#f0a892}' +
    '.azt-row{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin:12px 0 0}' +
    '.azt-btn{padding:9px 16px;border-radius:10px;border:1px solid #efdca6;background:rgba(239,220,166,.2);color:inherit;font-family:inherit;font-weight:700;cursor:pointer}' +
    '.azt-btn.ghost{border-color:rgba(255,255,255,.25);background:transparent;font-weight:400}' +
    '.azt-count{margin-inline-start:auto;font-size:12.5px;opacity:.8}' +
    '.azt-src{margin:12px 0 0;font-size:11.5px;opacity:.6;line-height:1.7}' +
    '.azt-arrow{position:absolute;font-size:16px;color:rgba(239,220,166,.85);pointer-events:none}';

  function styleOnce() {
    if (document.getElementById(CSS_ID)) return;
    var st = document.createElement('style');
    st.id = CSS_ID;
    st.textContent = CSS;
    document.head.appendChild(st);
  }
  function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }
  function arNum(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.charAt(+d); }); }

  /* ------------------------- محرك اللوحة ------------------------- */
  /* opts: {title, sub, step, svg, slots:[{id,x,y,w,h,answer}], chips:[{id,label}], done, src, onAllPlaced} */
  function board(opts) {
    styleOnce();
    var wrap = el('div', 'azt');
    var card = el('div', 'azt-card');

    var head = el('div', 'azt-head');
    head.appendChild(el('span', 'azt-title', opts.title));
    if (opts.step) head.appendChild(el('span', 'azt-step', opts.step));
    card.appendChild(head);
    if (opts.sub) card.appendChild(el('p', 'azt-sub', opts.sub));

    var stage = el('div', 'azt-stage');
    stage.innerHTML = opts.svg || '';
    card.appendChild(stage);

    var tray = el('div', 'azt-tray');
    card.appendChild(tray);

    var feed = el('div', 'azt-feed', '');
    card.appendChild(feed);

    var row = el('div', 'azt-row');
    var reset = el('button', 'azt-btn ghost', 'إعادة');
    reset.type = 'button';
    var count = el('span', 'azt-count', '');
    row.appendChild(reset);
    row.appendChild(count);
    card.appendChild(row);

    card.appendChild(el('p', 'azt-src', opts.src || 'المصدر: كتاب العلوم (اكتشف وتعلم) — الصف الثالث الإعدادي — الترم الأول 2026/2027.'));

    wrap.appendChild(card);

    var placed = 0, total = opts.slots.length, selected = null, locked = false;

    var slotEls = {};
    opts.slots.forEach(function (s) {
      var d = el('div', 'azt-slot', s.hint || '');
      d.style.left = s.x + '%';
      d.style.top = s.y + '%';
      d.style.width = s.w + '%';
      d.style.height = s.h + '%';
      d.setAttribute('data-slot', s.id);
      d.setAttribute('role', 'button');
      d.setAttribute('tabindex', '0');
      stage.appendChild(d);
      slotEls[s.id] = d;
      d.addEventListener('click', function () {
        if (selected) tryPlace(selected.chip, selected.node, s.id);
      });
    });

    var chipEls = {};
    opts.chips.forEach(function (c) {
      var b = el('button', 'azt-chip', c.label);
      b.type = 'button';
      b.setAttribute('data-chip', c.id);
      if (!/[\u0600-\u06FF]/.test(c.label)) b.setAttribute('data-ltr', '1');
      tray.appendChild(b);
      chipEls[c.id] = b;
      b.addEventListener('click', function () {
        if (b.classList.contains('used')) return;
        Array.prototype.forEach.call(tray.children, function (x) { x.classList.remove('sel'); });
        selected = { chip: c, node: b };
        b.classList.add('sel');
        feed.className = 'azt-feed';
        feed.textContent = 'دلوقتي اضغط على المكان اللي تحطها فيه.';
      });
      b.addEventListener('pointerdown', function (ev) {
        if (b.classList.contains('used')) return;
        ev.preventDefault();
        startDrag(c, b, ev);
      });
    });

    function paintCount() {
      count.textContent = 'صح: ' + arNum(placed) + ' من ' + arNum(total);
    }

    function tryPlace(chip, chipNode, slotId) {
      var s = opts.slots.filter(function (x) { return x.id === slotId; })[0];
      if (!s || !s.answer) return;
      if (slotEls[slotId].classList.contains('ok')) return;
      if (chip.id === s.answer) {
        slotEls[slotId].className = 'azt-slot ok';
        slotEls[slotId].textContent = chip.label;
        if (!chip.reuse) chipNode.classList.add('used');
        chipNode.classList.remove('sel');
        placed++;
        selected = null;
        feed.className = 'azt-feed ok';
        feed.textContent = opts.okText || 'صح. ';
        paintCount();
        if (placed === total) {
          feed.className = 'azt-feed ok';
          feed.textContent = opts.done || 'خلصت اللوحة كلها صح.';
        }
      } else {
        slotEls[slotId].className = 'azt-slot no';
        setTimeout(function () { slotEls[slotId].className = 'azt-slot'; }, 450);
        feed.className = 'azt-feed no';
        feed.textContent = s.whyWrong || 'مش المكان الصح. فكّر تاني وجرّب.';
        selected = null;
        chipNode.classList.remove('sel');
      }
    }

    function startDrag(chip, node, ev) {
      var ghost = el('div', 'azt-chip ghost', chip.label);
      document.body.appendChild(ghost);
      var moved = false;
      function move(e) {
        moved = true;
        ghost.style.left = e.clientX + 'px';
        ghost.style.top = e.clientY + 'px';
        var over = document.elementFromPoint(e.clientX, e.clientY);
        Array.prototype.forEach.call(stage.children, function (x) {
          if (x.classList && x.classList.contains('azt-slot')) x.classList.remove('over');
        });
        var sl = over && over.closest ? over.closest('.azt-slot') : null;
        if (sl) sl.classList.add('over');
      }
      move(ev);
      function up(e) {
        document.removeEventListener('pointermove', move);
        document.removeEventListener('pointerup', up);
        if (ghost.parentNode) ghost.parentNode.removeChild(ghost);
        Array.prototype.forEach.call(stage.children, function (x) {
          if (x.classList && x.classList.contains('azt-slot')) x.classList.remove('over');
        });
        var over = document.elementFromPoint(e.clientX, e.clientY);
        var sl = over && over.closest ? over.closest('.azt-slot') : null;
        if (sl) tryPlace(chip, node, sl.getAttribute('data-slot'));
        else if (moved) {
          feed.className = 'azt-feed';
          feed.textContent = 'سيب البطاقة على مكانها في الرسم.';
        }
      }
      document.addEventListener('pointermove', move);
      document.addEventListener('pointerup', up);
    }

    reset.addEventListener('click', function () {
      placed = 0; selected = null; locked = false;
      Array.prototype.forEach.call(stage.querySelectorAll('.azt-slot'), function (d) {
        d.className = 'azt-slot';
        d.textContent = '';
      });
      opts.slots.forEach(function (s) { if (s.hint) slotEls[s.id].textContent = s.hint; });
      Array.prototype.forEach.call(tray.children, function (x) { x.classList.remove('used'); x.classList.remove('sel'); });
      feed.className = 'azt-feed';
      feed.textContent = '';
      paintCount();
      if (opts.onReset) opts.onReset();
    });

    paintCount();
    if (opts.onReady) opts.onReady({ stage: stage, feed: feed, slotEls: slotEls });
    return wrap;
  }

  /* ------------------------- الرسومات ------------------------- */
  var GOLD = '#efdca6';
  function svgWrap(inner, vh) {
    return '<svg viewBox="0 0 100 ' + (vh || 60) + '" preserveAspectRatio="none" aria-hidden="true">' +
      '<defs>' +
      '<linearGradient id="azt-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + GOLD + '" stop-opacity=".28"/><stop offset="1" stop-color="' + GOLD + '" stop-opacity=".06"/></linearGradient>' +
      '<linearGradient id="azt-blue" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6fa8dc" stop-opacity=".55"/><stop offset="1" stop-color="#6fa8dc" stop-opacity=".18"/></linearGradient>' +
      '<linearGradient id="azt-rock" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9b18a" stop-opacity=".55"/><stop offset="1" stop-color="#8a7350" stop-opacity=".45"/></linearGradient>' +
      '</defs>' + inner + '</svg>';
  }
  function label(x, y, txt, size, fill) {
    return '<text x="' + x + '" y="' + y + '" font-size="' + (size || 2.6) + '" fill="' + (fill || 'rgba(255,255,255,.85)') +
      '" text-anchor="middle" font-family="inherit">' + txt + '</text>';
  }

  /* ============ ١) أنواع التفاعلات — اسحب المعادلة لسلة نوعها ============ */
  function sceneReactionBins() {
    var names = ['اتحاد مباشر', 'انحلال حراري', 'إحلال بسيط', 'إحلال مزدوج'];
    var out = '';
    for (var i = 0; i < 4; i++) {
      var x = 2 + i * 24.5;
      var cx = x + 3.4, cy = 5.6;
      var icon = '';
      if (i === 0) {
        icon = '<circle cx="' + (cx - 1.1) + '" cy="' + cy + '" r="2" fill="#9fd39b" fill-opacity=".55"/>' +
               '<circle cx="' + (cx + 1.1) + '" cy="' + cy + '" r="2" fill="#6fa8dc" fill-opacity=".55"/>';
      } else if (i === 1) {
        icon = '<circle cx="' + cx + '" cy="' + cy + '" r="2.1" fill="#e0a36f" fill-opacity=".6"/>' +
               '<path d="M' + (cx - 3) + ' ' + (cy - 2.6) + ' l-1.6 -1.6 M' + (cx + 3) + ' ' + (cy + 2.6) + ' l1.6 1.6" stroke="#e0a36f" stroke-width=".7"/>';
      } else if (i === 2) {
        icon = '<circle cx="' + (cx - 1.6) + '" cy="' + cy + '" r="1.8" fill="#c8a5e0" fill-opacity=".6"/>' +
               '<circle cx="' + (cx + 1.8) + '" cy="' + cy + '" r="1.4" fill="#9fd39b" fill-opacity=".6"/>' +
               '<path d="M' + (cx - .4) + ' ' + cy + ' h1.6" stroke="#efdca6" stroke-width=".6"/>';
      } else {
        icon = '<circle cx="' + (cx - 1.6) + '" cy="' + (cy - 1.2) + '" r="1.5" fill="#6fa8dc" fill-opacity=".6"/>' +
               '<circle cx="' + (cx + 1.6) + '" cy="' + (cy - 1.2) + '" r="1.5" fill="#e0a36f" fill-opacity=".6"/>' +
               '<circle cx="' + (cx - 1.6) + '" cy="' + (cy + 1.4) + '" r="1.5" fill="#e0a36f" fill-opacity=".6"/>' +
               '<circle cx="' + (cx + 1.6) + '" cy="' + (cy + 1.4) + '" r="1.5" fill="#6fa8dc" fill-opacity=".6"/>';
      }
      out += '<rect x="' + x + '" y="1.5" width="23.5" height="8.6" rx="3" fill="url(#azt-g)" stroke="' + GOLD + '" stroke-opacity=".55"/>' +
        icon + label(x + 14, 6.9, names[i], 2.5, '#f6e9c4') +
        '<rect x="' + x + '" y="11" width="23.5" height="23" rx="3" fill="rgba(0,0,0,.26)" stroke="' + GOLD + '" stroke-opacity=".32" stroke-dasharray="2 2"/>';
    }
    out += label(50, 38.5, 'كل معادلة في سلة نوعها — أنواع التفاعلات الأربعة من ص٣ وشكل ١', 2.3, 'rgba(255,255,255,.55)');
    return svgWrap(out, 42);
  }

  NS.touch['science:0:0'] = {
    title: 'صنّف التفاعلات بإيدك',
    sub: 'اسحب كل معادلة من تحت وحطها في سلة نوعها الصح. لو غلطت هترجع وتقولك ليه.',
    step: '٤ معادلات',
    svg: sceneReactionBins(),
    slots: [
      { id: 'b0', x: 2.4, y: 26, w: 23, h: 55, hint: 'اسحب هنا', answer: 'e-mg', whyWrong: 'مادتين اتحدوا ومركب واحد طلع؟ يبقى اتحاد مباشر (ص٤).' },
      { id: 'b1', x: 26.9, y: 26, w: 23, h: 55, hint: 'اسحب هنا', answer: 'e-caco3', whyWrong: 'مركب واحد اتفكك بالتسخين لمادتين أبسط؟ يبقى انحلال حراري (ص٥).' },
      { id: 'b2', x: 51.4, y: 26, w: 23, h: 55, hint: 'اسحب هنا', answer: 'e-zn', whyWrong: 'عنصر حل محل عنصر في مركبه؟ يبقى إحلال بسيط (ص٨).' },
      { id: 'b3', x: 75.9, y: 26, w: 23, h: 55, hint: 'اسحب هنا', answer: 'e-agno3', whyWrong: 'مركبين تبادلوا الأيونات وطلع راسب؟ يبقى إحلال مزدوج (ص١١).' }
    ],
    chips: [
      { id: 'e-mg', label: '2Mg + O₂ → 2MgO' },
      { id: 'e-caco3', label: 'CaCO₃ → CaO + CO₂' },
      { id: 'e-zn', label: 'Zn + CuSO₄ → ZnSO₄ + Cu' },
      { id: 'e-agno3', label: 'AgNO₃ + NaCl → NaNO₃ + AgCl↓' }
    ],
    okText: 'صح. المعادلة في سلة نوعها.',
    done: 'كل المعادلات في مكانها الصح. راجع المعمل تحت وشغّل التفاعل بنفسك.',
    src: 'المعادلات وأنواعها من كتاب العلوم — الثالث الإعدادي — الترم الأول 2026/2027 (ص٤، ٥، ٨، ١١).'
  };

  /* ============ ٢) الاحتراق — صنّف النواتج ============ */
  function sceneCombustion() {
    return svgWrap(
      '<rect x="2" y="2" width="46" height="9" rx="2" fill="url(#azt-g)" stroke="' + GOLD + '" stroke-opacity=".5"/>' +
      label(25, 8, 'احتراق تام (أكسجين وفير)', 2.3) +
      '<rect x="52" y="2" width="46" height="9" rx="2" fill="rgba(200,90,70,.18)" stroke="#c85a46" stroke-opacity=".6"/>' +
      label(75, 8, 'احتراق غير تام (أكسجين ناقص)', 2.3) +
      '<circle cx="14" cy="44" r="6" fill="#6fa8dc" fill-opacity=".35"/>' +
      '<circle cx="30" cy="44" r="6" fill="#9fd39b" fill-opacity=".35"/>' +
      '<circle cx="64" cy="44" r="6" fill="#e0a36f" fill-opacity=".35"/>' +
      '<circle cx="84" cy="44" r="6" fill="#6b6b6b" fill-opacity=".45"/>' +
      label(50, 55, 'ميثان + أكسجين ← النواتج', 2.4)
    );
  }

  NS.touch['science:0:1'] = {
    title: 'نواتج الاحتراق',
    sub: 'نفس الوقود، وكمية الأكسجين هي اللي بتحدد الناتج. اسحب كل ناتج لمكانه.',
    step: '٤ نواتج',
    svg: sceneCombustion(),
    slots: [
      { id: 'c0', x: 4, y: 22, w: 20, h: 16, answer: 'w-co2', whyWrong: 'وفرة الأكسجين تعطي ثاني أكسيد كربون، مش أول أكسيد (ص١٩).' },
      { id: 'c1', x: 26, y: 22, w: 20, h: 16, answer: 'w-h2o', whyWrong: 'الهيدروجين في الوقود بيتحد مع الأكسجين ويكوّن بخار ماء (ص١٩).' },
      { id: 'c2', x: 54, y: 22, w: 20, h: 16, answer: 'w-co', whyWrong: 'الأكسجين الناقص بيوقف التفاعل عند أول أكسيد كربون، وهو سام (ص١٩).' },
      { id: 'c3', x: 76, y: 22, w: 20, h: 16, answer: 'w-soot', whyWrong: 'نقص شديد في الأكسجين يطلّع كربون حر: سخام أسود (ص١٩).' }
    ],
    chips: [
      { id: 'w-co2', label: 'ثاني أكسيد كربون' },
      { id: 'w-h2o', label: 'بخار ماء' },
      { id: 'w-co', label: 'أول أكسيد كربون' },
      { id: 'w-soot', label: 'سخام' }
    ],
    okText: 'صح.',
    done: 'تمام: التام بيدي ماء وثاني أكسيد كربون، والناقص بيدي أول أكسيد كربون أو سخام.',
    src: 'نواتج الاحتراق التام وغير التام: كتاب العلوم — الثالث الإعدادي — الترم الأول 2026/2027 (ص١٨–١٩).'
  };

  /* ============ ٣) التدخين — كل مادة وضررها ============ */
  function sceneSmoking() {
    return svgWrap(
      '<rect x="4" y="6" width="30" height="48" rx="6" fill="rgba(200,120,120,.14)" stroke="rgba(255,255,255,.18)"/>' +
      label(19, 4, 'المادة', 2.3) +
      '<rect x="62" y="6" width="34" height="48" rx="6" fill="rgba(120,180,200,.14)" stroke="rgba(255,255,255,.18)"/>' +
      label(79, 4, 'الضرر', 2.3) +
      label(79, 16, 'إدمان', 2.4) +
      label(79, 32, 'ترسّب في الحويصلات', 2.2) +
      label(79, 48, 'ياخد مكان الأكسجين', 2.2) +
      '<path d="M36 16 H60" stroke="' + GOLD + '" stroke-opacity=".4" stroke-dasharray="2 2"/>' +
      '<path d="M36 32 H60" stroke="' + GOLD + '" stroke-opacity=".4" stroke-dasharray="2 2"/>' +
      '<path d="M36 48 H60" stroke="' + GOLD + '" stroke-opacity=".4" stroke-dasharray="2 2"/>'
    );
  }

  NS.touch['science:0:2'] = {
    title: 'وصّل المادة بضررها',
    sub: 'كل مادة في دخان التبغ ليها شغلة مختلفة في الجسم. اسحب كل مادة وحطها قصاد ضررها.',
    step: '٣ مواد',
    svg: sceneSmoking(),
    slots: [
      { id: 's0', x: 6, y: 14, w: 26, h: 15, answer: 'x-nic', whyWrong: 'اللي بيسبب الإدمان هو النيكوتين (ص٢٥–٣٤).' },
      { id: 's1', x: 6, y: 33, w: 26, h: 15, answer: 'x-tar', whyWrong: 'اللي بيترسب على جدر الحويصلات هو القطران (ص٢٥–٣٤).' },
      { id: 's2', x: 6, y: 52, w: 26, h: 15, answer: 'x-co', whyWrong: 'اللي بياخد مكان الأكسجين في الدم هو أول أكسيد الكربون (ص٢٥–٣٤).' }
    ],
    chips: [
      { id: 'x-nic', label: 'نيكوتين' },
      { id: 'x-tar', label: 'قطران' },
      { id: 'x-co', label: 'أول أكسيد كربون' }
    ],
    okText: 'صح.',
    done: 'الثلاثة في مكانهم. الضرر بيبدأ من أول سيجارة، ومش على المدخن لوحده.',
    src: 'مكونات دخان التبغ وأضرارها: كتاب العلوم — الثالث الإعدادي — الترم الأول 2026/2027 (ص٢٥–٣٤).'
  };

  /* ============ ٤) التيار — وصّل الجهاز في مكانه ============ */
  function sceneCircuit() {
    return svgWrap(
      '<rect x="6" y="10" width="88" height="42" rx="4" fill="none" stroke="rgba(239,220,166,.35)"/>' +
      /* بطارية */
      '<rect x="8" y="26" width="6" height="10" rx="1" fill="url(#azt-g)" stroke="' + GOLD + '"/>' +
      label(11, 42, 'مصدر', 2.2) +
      /* مصباح */
      '<circle cx="50" cy="12" r="5" fill="rgba(239,220,166,.25)" stroke="' + GOLD + '"/>' +
      label(50, 24, 'مصباح', 2.2) +
      /* مقاومة */
      '<rect x="44" y="44" width="14" height="6" rx="1" fill="rgba(255,255,255,.18)" stroke="rgba(255,255,255,.35)"/>' +
      label(51, 40, 'مقاومة', 2.2)
    );
  }

  NS.touch['science:1:0'] = {
    title: 'ركّب أجهزة القياس',
    sub: 'الأميتر بيقيس التيار وبيتوصل في مسار الدايرة، والفولتميتر بيقيس فرق الجهد وبيتوصل بين النقطتين. اسحب كل جهاز لمكانه.',
    step: '٢ أجهزة',
    svg: sceneCircuit(),
    slots: [
      { id: 'a0', x: 22, y: 8, w: 16, h: 12, answer: 'm-am', whyWrong: 'الأميتر بيقيس شدة التيار، وبيتوصل على التوالي في مسار الدايرة (ص٣٥–٤٥).' },
      { id: 'v0', x: 68, y: 8, w: 18, h: 12, answer: 'm-volt', whyWrong: 'الفولتميتر بيقيس فرق الجهد، وبيتوصل على التوازي بين النقطتين (ص٣٥–٤٥).' }
    ],
    chips: [
      { id: 'm-am', label: 'أميتر — على التوالي' },
      { id: 'm-volt', label: 'فولتميتر — على التوازي' }
    ],
    okText: 'صح.',
    done: 'كده الدايرة كاملة: الأميتر في المسار، والفولتميتر بين النقطتين.',
    src: 'أجهزة القياس وتوصيلها: كتاب العلوم — الثالث الإعدادي — الترم الأول 2026/2027 (ص٣٥–٤٥).'
  };

  /* ============ ٥) الدوائر — احسب المقاومة المكافئة ============ */
  function sceneOhm() {
    return svgWrap(
      '<rect x="4" y="6" width="44" height="46" rx="3" fill="rgba(111,168,220,.12)" stroke="rgba(111,168,220,.45)"/>' +
      label(26, 4, 'توالي', 2.4) +
      '<rect x="52" y="6" width="44" height="46" rx="3" fill="rgba(159,211,155,.12)" stroke="rgba(159,211,155,.45)"/>' +
      label(74, 4, 'توازي', 2.4) +
      '<rect x="10" y="14" width="10" height="4" rx="1" fill="rgba(255,255,255,.35)"/>' +
      '<rect x="26" y="14" width="10" height="4" rx="1" fill="rgba(255,255,255,.35)"/>' +
      label(26, 24, '٣ أوم + ٣ أوم', 2.2) +
      '<rect x="58" y="14" width="10" height="4" rx="1" fill="rgba(255,255,255,.35)"/>' +
      '<rect x="74" y="14" width="10" height="4" rx="1" fill="rgba(255,255,255,.35)"/>' +
      label(74, 24, '٣ أوم + ٣ أوم', 2.2)
    );
  }

  NS.touch['science:1:1'] = {
    title: 'احسب المقاومة المكافئة',
    sub: 'مقاومتان متساويتان ٣ أوم. اسحب الرقم الصح لكل توصيلة. القاعدة من الدرس: توالي R′ = nR، وتوازي R′ = R ÷ n.',
    step: '٢ نتائج',
    svg: sceneOhm(),
    slots: [
      { id: 'r1', x: 12, y: 30, w: 28, h: 14, answer: 'n-6', whyWrong: 'في التوالي بنجمع: R′ = ٢ × ٣ = ٦ أوم (ص٤٩).' },
      { id: 'r2', x: 60, y: 30, w: 28, h: 14, answer: 'n-15', whyWrong: 'في التوازي بنقسم: R′ = ٣ ÷ ٢ = ١٫٥ أوم (ص٥٠).' }
    ],
    chips: [
      { id: 'n-6', label: '٦ أوم' },
      { id: 'n-15', label: '١٫٥ أوم' },
      { id: 'n-3', label: '٣ أوم' }
    ],
    okText: 'صح.',
    done: 'مظبوط: التوالي بيجمع، والتوازي بيقلل. جرّب بنفس الأرقام في معمل الكهربية تحت.',
    src: 'قانون أوم والتوالي والتوازي: كتاب العلوم — الثالث الإعدادي — الترم الأول 2026/2027 (ص٤٨–٥٠).'
  };

  /* ============ ٦) المحرك — ركّب وشغّل ============ */
  function sceneMotor() {
    return svgWrap(
      '<rect x="18" y="12" width="64" height="36" rx="6" fill="rgba(255,255,255,.05)" stroke="rgba(239,220,166,.35)"/>' +
      '<rect x="6" y="20" width="10" height="20" rx="2" fill="rgba(200,90,70,.35)" stroke="#c85a46"/>' +
      label(11, 46, 'مغناطيس', 2.1) +
      '<rect x="84" y="20" width="10" height="20" rx="2" fill="rgba(90,140,200,.35)" stroke="#6fa8dc"/>' +
      label(89, 46, 'مغناطيس', 2.1) +
      '<g id="azt-coil" style="transform-origin:50px 30px">' +
      '<circle cx="50" cy="30" r="11" fill="none" stroke="#d9a441" stroke-width="2.4" stroke-dasharray="4 3"/>' +
      '</g>' +
      label(50, 56, 'الملف بين القطبين', 2.2)
    );
  }

  NS.touch['science:1:2'] = {
    title: 'ركّب المحرك الكهربي',
    sub: 'المحرك ملف نحاسي معزول بين قطبي مغناطيس دائم. اسحب الأجزاء لمكانها، وبعد ما تخلص اضغط «شغّل».',
    step: '٣ أجزاء',
    svg: sceneMotor(),
    slots: [
      { id: 'p1', x: 34, y: 16, w: 32, h: 8, answer: 'p-coil', whyWrong: 'اللي بيلف جوه المحرك هو الملف النحاسي المعزول (ص٥٤–٦٤).' },
      { id: 'p2', x: 2, y: 6, w: 24, h: 8, answer: 'p-mag', whyWrong: 'المجال المغناطيسي في المحرك مصدره مغناطيس دائم (ص٥٤–٦٤).' },
      { id: 'p3', x: 74, y: 6, w: 24, h: 8, answer: 'p-src', whyWrong: 'التيار لازم يجي من مصدر؛ من غيره مفيش حركة (ص٥٤–٦٤).' }
    ],
    chips: [
      { id: 'p-coil', label: 'ملف نحاسي معزول' },
      { id: 'p-mag', label: 'مغناطيس دائم' },
      { id: 'p-src', label: 'مصدر تيار' }
    ],
    okText: 'صح.',
    done: 'المحرك جاهز. التيار في الملف جوه المجال المغناطيسي هو اللي بيعمل الدوران.',
    src: 'تركيب المحرك الكهربي: كتاب العلوم — الثالث الإعدادي — الترم الأول 2026/2027 (ص٥٤–٦٤).',
    onReady: function (ctx) {
      var btn = el('button', 'azt-btn', 'شغّل');
      btn.type = 'button';
      btn.onclick = function () {
        var coil = ctx.stage.querySelector('#azt-coil');
        if (!coil) return;
        coil.style.transition = 'transform 1.1s linear';
        coil.style.transform = 'rotate(360deg)';
        setTimeout(function () { coil.style.transform = 'rotate(0deg)'; }, 1200);
      };
      var row = ctx.stage.parentNode.querySelector('.azt-row');
      if (row) row.insertBefore(btn, row.firstChild);
    }
  };

  /* ============ ٧) الوراثة — املأ مربع بانيت ============ */
  function scenePunnett() {
    var cells = '';
    for (var r = 0; r < 2; r++) {
      for (var c = 0; c < 2; c++) {
        cells += '<rect x="' + (26 + c * 20) + '" y="' + (14 + r * 16) + '" width="20" height="16" fill="rgba(255,255,255,.04)" stroke="rgba(255,255,255,.16)"/>';
      }
    }
    return svgWrap(
      label(16, 12, 'Bb', 3) +
      label(8, 24, 'B', 2.6) + label(8, 40, 'b', 2.6) +
      label(36, 10, 'B', 2.6) + label(56, 10, 'b', 2.6) +
      cells +
      label(50, 56, 'تلقيح Bb × Bb', 2.3)
    );
  }

  NS.touch['science:2:0'] = {
    title: 'املأ مربع بانيت',
    sub: 'الأب Bb والأم Bb. اسحب التركيب الصح لكل خانة، وبعدها شوف نسبة السائد للمتنحي.',
    step: '٤ خانات',
    svg: scenePunnett(),
    slots: [
      { id: 'q0', x: 26.5, y: 24, w: 19, h: 25, answer: 'g-BB', whyWrong: 'خانة B + B = BB.' },
      { id: 'q1', x: 46.5, y: 24, w: 19, h: 25, answer: 'g-Bb', whyWrong: 'خانة B + b = Bb.' },
      { id: 'q2', x: 26.5, y: 51, w: 19, h: 25, answer: 'g-Bb', whyWrong: 'خانة b + B = Bb.' },
      { id: 'q3', x: 46.5, y: 51, w: 19, h: 25, answer: 'g-bb', whyWrong: 'خانة b + b = bb، ودي الوحيدة اللي بتظهر عليها الصفة المتنحية.' }
    ],
    chips: [
      { id: 'g-BB', label: 'BB' },
      { id: 'g-Bb', label: 'Bb', reuse: true },
      { id: 'g-bb', label: 'bb' }
    ],
    okText: 'صح.',
    done: 'المربع كامل: BB وBb وBb وbb — يعني السائد في ٣ والمتنحي في ١، والنسبة ٣ : ١.',
    src: 'الأليلات ومربع بانيت ونسبة ٣ : ١: كتاب العلوم — الثالث الإعدادي — الترم الأول 2026/2027 (ص٦٥–٧٤).'
  };

  /* ============ ٨) الانتخاب — مين بيكمّل ومين بيتراجع ============ */
  function sceneSelection() {
    return svgWrap(
      '<rect x="4" y="4" width="92" height="10" rx="2" fill="rgba(159,211,155,.16)" stroke="rgba(159,211,155,.5)"/>' +
      label(50, 11, 'بيئة: غذاء قليل + مفترسات', 2.3) +
      '<rect x="4" y="44" width="44" height="12" rx="2" fill="rgba(159,211,155,.14)" stroke="rgba(159,211,155,.45)"/>' +
      label(26, 52, 'يعيش ويتكاثر', 2.2) +
      '<rect x="52" y="44" width="44" height="12" rx="2" fill="rgba(200,90,70,.14)" stroke="rgba(200,90,70,.45)"/>' +
      label(74, 52, 'يتراجع عدده', 2.2)
    );
  }

  NS.touch['science:2:1'] = {
    title: 'الانتخاب الطبيعي',
    sub: 'في البيئة دي، مين هيعيش ويتكاثر ومين هيتناقص؟ اسحب كل فرد لنتيجته.',
    step: '٤ أفراد',
    svg: sceneSelection(),
    slots: [
      { id: 'k0', x: 6, y: 20, w: 20, h: 12, answer: 'i-fit', whyWrong: 'الفرد الأكتر ملاءمة هو اللي بيعيش ويتكاثر (ص٧٥–٨٤).' },
      { id: 'k1', x: 6, y: 34, w: 20, h: 8, answer: 'i-fast', whyWrong: 'السرعة في الهرب من المفترسات بتزوّد فرص البقاء (ص٧٥–٨٤).' },
      { id: 'k2', x: 74, y: 20, w: 20, h: 12, answer: 'i-weak', whyWrong: 'الفرد الأقل ملاءمة بيتراجع عدده مع الزمن (ص٧٥–٨٤).' },
      { id: 'k3', x: 74, y: 34, w: 20, h: 8, answer: 'i-slow', whyWrong: 'ضعف القدرة على الهرب بيقلل فرص البقاء في وجود مفترسات (ص٧٥–٨٤).' }
    ],
    chips: [
      { id: 'i-fit', label: 'بيتحمل قلة الأكل' },
      { id: 'i-fast', label: 'بيهرب بسرعة' },
      { id: 'i-weak', label: 'محتاج أكل كتير' },
      { id: 'i-slow', label: 'بطيء في الهرب' }
    ],
    okText: 'صح.',
    done: 'ده الانتخاب الطبيعي: الطبيعة مش بتختار بإرادتها، الأفراد الأكثر ملاءمة هما اللي بيكملوا.',
    src: 'الانتخاب الطبيعي: كتاب العلوم — الثالث الإعدادي — الترم الأول 2026/2027 (ص٧٥–٨٤).'
  };

  /* ============ ٩) السجل الحفري — رتّب الطبقات ============ */
  function sceneLayers() {
    var out = '';
    for (var i = 0; i < 4; i++) {
      out += '<rect x="18" y="' + (8 + i * 11) + '" width="64" height="10" rx="1.5" fill="url(#azt-rock)" stroke="rgba(255,255,255,.22)"/>';
    }
    out += '<path d="M12 8 V50" stroke="' + GOLD + '" stroke-opacity=".6"/>' +
      label(6, 10, 'فوق', 2.2) + label(6, 52, 'تحت', 2.2);
    return svgWrap(out);
  }

  NS.touch['science:3:0'] = {
    title: 'رتّب الطبقات',
    sub: 'القاعدة: الطبقة الأعمق أقدم. اسحب وصف كل طبقة لمكانها من فوق لتحت.',
    step: '٤ طبقات',
    svg: sceneLayers(),
    slots: [
      { id: 'l0', x: 84, y: 12, w: 14, h: 16, answer: 'y-new', whyWrong: 'الطبقة السطحية هي الأحدث (ص٨٩).' },
      { id: 'l1', x: 84, y: 30, w: 14, h: 16, answer: 'y-mid', whyWrong: 'اللي تحت السطحية أقدم منها (ص٨٩).' },
      { id: 'l2', x: 84, y: 48, w: 14, h: 16, answer: 'y-old', whyWrong: 'كل ما ننزل الطبقة تقدم (ص٨٩).' },
      { id: 'l3', x: 84, y: 66, w: 14, h: 16, answer: 'y-oldest', whyWrong: 'الطبقة الأعمق هي الأقدم (ص٨٩).' }
    ],
    chips: [
      { id: 'y-new', label: 'أحدث طبقة' },
      { id: 'y-mid', label: 'أقدم من السطحية' },
      { id: 'y-old', label: 'أقدم وأعمق' },
      { id: 'y-oldest', label: 'الأقدم' }
    ],
    okText: 'صح.',
    done: 'الترتيب صح: فوق = أحدث، وتحت = أقدم. ودي قاعدة تعاقب الطبقات.',
    src: 'تعاقب الطبقات: كتاب العلوم — الثالث الإعدادي — الترم الأول 2026/2027 (ص٨٥–٩٤، والقاعدة ص٨٩).'
  };

  /* ============ ١٠) الأزمنة — رتّب السلم ============ */
  function sceneGeoTime() {
    return svgWrap(
      '<rect x="26" y="4" width="48" height="10" rx="2" fill="url(#azt-g)" stroke="' + GOLD + '"/>' +
      '<rect x="30" y="18" width="40" height="9" rx="2" fill="rgba(239,220,166,.16)" stroke="' + GOLD + '" stroke-opacity=".6"/>' +
      '<rect x="34" y="31" width="32" height="9" rx="2" fill="rgba(111,168,220,.16)" stroke="rgba(111,168,220,.6)"/>' +
      '<rect x="38" y="44" width="24" height="9" rx="2" fill="rgba(159,211,155,.16)" stroke="rgba(159,211,155,.6)"/>' +
      label(50, 58, 'من الأكبر للأصغر', 2.2)
    );
  }

  NS.touch['science:3:1'] = {
    title: 'سلّم الزمن الجيولوجي',
    sub: 'رتّب الوحدات من الأكبر للأصغر: دهر ← حقبة ← عصر ← زمن. اسحب كل وحدة لمكانها.',
    step: '٤ وحدات',
    svg: sceneGeoTime(),
    slots: [
      { id: 't0', x: 27, y: 7, w: 46, h: 16, answer: 'u-dahr', whyWrong: 'أكبر وحدة في الترتيب هي الدهر (ص٩٥–١٠٩).' },
      { id: 't1', x: 31, y: 30, w: 38, h: 15, answer: 'u-haqba', whyWrong: 'الحقبة أصغر من الدهر وأكبر من العصر (ص٩٥–١٠٩).' },
      { id: 't2', x: 35, y: 52, w: 30, h: 15, answer: 'u-asr', whyWrong: 'العصر أصغر من الحقبة (ص٩٥–١٠٩).' },
      { id: 't3', x: 39, y: 73, w: 22, h: 15, answer: 'u-zaman', whyWrong: 'أصغر وحدة في الترتيب هي الزمن (ص٩٥–١٠٩).' }
    ],
    chips: [
      { id: 'u-dahr', label: 'دهر' },
      { id: 'u-haqba', label: 'حقبة' },
      { id: 'u-asr', label: 'عصر' },
      { id: 'u-zaman', label: 'زمن' }
    ],
    okText: 'صح.',
    done: 'السلّم كامل: دهر ← حقبة ← عصر ← زمن. وكل وحدة جوّه اللي أكبر منها.',
    src: 'مقياس الزمن الجيولوجي: كتاب العلوم — الثالث الإعدادي — الترم الأول 2026/2027 (ص٩٥–١٠٩).'
  };

  /* كل لوحة: {title, mount(el)} */
  Object.keys(NS.touch).forEach(function (key) {
    var conf = NS.touch[key];
    conf.lessonKey = key;
    conf.mount = function (root) {
      if (!root) return;
      root.innerHTML = '';
      root.appendChild(board(conf));
    };
  });

  NS.touchBoard = board;
  NS.touchReady = true;
})();
