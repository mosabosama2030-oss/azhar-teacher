/* fullscreen-layer.js — زرار ملء الشاشة الموحّد لكل أنيميشن وشكل في التطبيق.
   ليه ملف مستقل؟ عشان يشتغل على أي حاجة موجودة ([data-science-lab]، .fig-wrap،
   أي طبقة أنيميشن جوه كارت) من غير ما يبقى جوّه أي ملف منهم، ومايتكسرش لما حد
   يعدّل طبقة تانية. بيتحمّل آخر حاجة في index.html وفي bundle.mjs.

   العقد مع أي طبقة أنيميشن:
   - لما الكارت يدخل/يخرج من الملء بنبعت حدث 'azhar:fullscreen' على العنصر نفسه
     و'resize' على النافذة، فأي طبقة بتعيد حساب مقاس الكانفس/الـSVG من نفس الحدثين.
   - بنحترم prefers-reduced-motion: بنوقف الأنيميشن والانتقالات جوه الملء بس. */
(function () {
  'use strict';
  var ON = 'azh-fs-on', LOCK = 'azh-fs-lock';
  var BTN = 'azh-fs-btn', CLOSE = 'azh-fs-close';
  var SEL = '[data-science-lab],[data-science-anim],[data-bond-anim],.fig-wrap';
  var current = null, savedScroll = 0, saved = [];

  var CSS = [
    '[data-science-lab],[data-science-anim],[data-bond-anim],.fig-wrap{position:relative}',
    '.' + BTN + '{position:absolute;top:6px;left:6px;z-index:5;width:32px;height:32px;border-radius:9px;',
    'border:1px solid rgba(18,33,27,.18);background:rgba(255,255,255,.92);color:#12211b;font:700 15px/1 Tahoma,Arial;',
    'display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0;box-shadow:0 1px 3px rgba(0,0,0,.12)}',
    '.' + BTN + ':focus-visible{outline:2px solid #1d6b52;outline-offset:2px}',
    '.' + CLOSE + '{position:fixed;top:10px;left:10px;z-index:10001;width:40px;height:40px;border-radius:12px;',
    'border:1px solid rgba(18,33,27,.2);background:#fff;color:#12211b;font:700 20px/1 Tahoma,Arial;',
    'display:none;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.18)}',
    '.' + ON + '{position:fixed!important;inset:0!important;z-index:10000!important;margin:0!important;justify-content:flex-start;',
    'width:100vw!important;height:100dvh!important;max-height:100dvh!important;padding:6px!important;',
    'background:#fff;overflow:auto;display:flex;align-items:center;justify-content:center;border:0!important;border-radius:0!important}',
    '.' + ON + '>*{flex:0 1 auto;min-width:0}',
    '.' + ON + ' svg,' + '.' + ON + ' canvas,' + '.' + ON + ' .fig-wrap{width:100%!important;max-width:100%!important;height:auto!important;max-height:calc(100dvh - 12px)!important}',
    'html.' + LOCK + ',html.' + LOCK + ' body{overflow:hidden!important}',
    '@media (prefers-reduced-motion: reduce){.' + ON + ' *{animation:none!important;transition:none!important}}',
    '@supports not (height:100dvh){.' + ON + '{height:100vh!important;max-height:100vh!important}}'
  ].join('');

  function css() {
    if (document.getElementById('azh-fs-style')) return;
    var s = document.createElement('style');
    s.id = 'azh-fs-style';
    s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }

  function fire(el, on) {
    /* بنبعت المساحة المتاحة جوه الحدث: الطبقة اللي بتعيد رسم الكانفس محتاجاها
       عشان ترسم على المقاس الكبير مش على مقاسها القديم. */
    var pad = 12;
    var box = { on: on, el: el,
                width: (el.clientWidth || window.innerWidth) - pad,
                height: (el.clientHeight || window.innerHeight) - pad };
    try { el.dispatchEvent(new CustomEvent('azhar:fullscreen', { bubbles: true, detail: box })); } catch (e) {}
    try { window.dispatchEvent(new Event('resize')); } catch (e) {}
  }

  /* المشهد الرئيسي جوه الكارت: أكبر canvas أو svg. */
  function visual(el) {
    var best = null, bestA = 0, ns = el.querySelectorAll('canvas,svg');
    for (var i = 0; i < ns.length; i++) {
      var r = ns[i].getBoundingClientRect();
      if (r.width < 60 || r.height < 40) continue;
      var a = r.width * r.height;
      if (a > bestA) { bestA = a; best = ns[i]; }
    }
    return best;
  }

  /* في وضع الملء المحتوى نفسه لازم يكبر، مش الحاوية بس: بنكبّر المشهد الرئيسي
     بنسبة تملأ المساحة المتاحة (سقف ٣× عشان مايبقاش مكبّر بشع).
     الكانفس/الـSVG اللي بيعيد رسم نفسه على 'azhar:fullscreen' بيبان حاد،
     واللي مابيعيدش بيرتفع بالـtransform (أكبر بس أقل حِدّة). */
  function clearTransform(v) {
    if (!v) return;
    v.style.removeProperty('transform');
    v.style.removeProperty('transform-origin');
    v.style.removeProperty('will-change');
  }

  function backingOf(el) {
    var c = el.querySelector('canvas');
    return c ? c.width + 'x' + c.height : null;
  }

  function fit(el) {
    var pad = 12;
    var availW = (el.clientWidth || window.innerWidth) - pad;
    var availH = (el.clientHeight || window.innerHeight) - pad;
    var v = visual(el);
    if (!v) return null;
    /* مخرج يدوي: أي عنصر عليه data-fs-noscale مابنلمسوش. */
    if (el.querySelector('[data-fs-noscale="1"]')) { clearTransform(v); return { skipped: 'opt-out' }; }
    /* لو الطبقة أعادت رسم الكانفس بنفسها على المقاس الكامل، التكبير بيبقى ضرر
       (تكبير فوق رسم معمول صح). بنقارن الأبعاد الخلفية باللي كانت قبل الحدث. */
    if (v.tagName === 'CANVAS' && el.__fsBacking0 && backingOf(el) !== el.__fsBacking0) {
      clearTransform(v);
      return { skipped: 'layer-redraw' };
    }
    v.style.removeProperty('transform');
    var r = v.getBoundingClientRect();
    if (!r.width || !r.height) return null;
    var k = Math.min(availW / r.width, availH / r.height, 3);
    if (k > 1.04) {
      v.style.setProperty('transform-origin', 'top center', 'important');
      v.style.setProperty('transform', 'scale(' + k.toFixed(3) + ')', 'important');
      v.style.setProperty('will-change', 'transform', 'important');
    }
    return { k: k, w: Math.round(r.width), h: Math.round(r.height) };
  }

  /* الملء بيعرض المشهد بس: بنخفي "بلوكات الكلام" (عنوان/شرح/كابشن/معادلة مكتوبة)
     ونسيب المشهد وعدّاداته وأي زر أو قائمة. القاعدة: نخفي أي عنصر جوه الكارت
     مالوش كانفس/زر/قائمة جواه ونصه ١٥ حرف أو أكتر. مابنلمسش كود أي طبقة. */
  var isolated = [];
  function prose(x) {
    /* بنخفي النصوص بس: فقرات وعناوين وكابشن، أو عنصر مافيهوش أي عنصر ابن
       ونصه كلام حقيقي. مابنخفيش أي حاوية فيها مشهد أو زر أو قائمة أو عدّاد. */
    if (/^(BUTTON|A|INPUT|SELECT|OPTION|TEXTAREA)$/.test(x.tagName)) return false;
    if (x.querySelector && x.querySelector('canvas,svg,button,input,select,textarea,[role=button]')) return false;
    if (/count|cnum|cbox|score|readout|meter|gauge|badge/i.test(String(x.className || '') + ' ' + (x.id || ''))) return false;
    var t = (x.textContent || '').trim();
    if (t.length < 12) return false;
    var letters = (t.match(/[\u0600-\u06FFA-Za-z]/g) || []).length;
    if (letters < 8) return false;
    var block = /^(P|H1|H2|H3|H4|H5|H6|FIGCAPTION|LI|BLOCKQUOTE|LABEL)$/.test(x.tagName);
    return block || x.children.length === 0;
  }

  function isolate(el, on) {
    var i;
    for (i = 0; i < isolated.length; i++) {
      if (isolated[i][1]) isolated[i][0].style.setProperty('display', isolated[i][1], isolated[i][2] || '');
      else isolated[i][0].style.removeProperty('display');
      var f = isolated[i][0];
      if (f.__fsFix) {
        for (var q = 0; q < f.__fsFix.length; q++) {
          var k = f.__fsFix[q];
          if (k[1]) f.style.setProperty(k[0], k[1], k[2] || ''); else f.style.removeProperty(k[0]);
        }
        f.__fsFix = null;
      }
    }
    isolated = [];
    if (!on) return;
    var v = visual(el);
    if (!v) return;
    var keep = [];
    var n = v;
    while (n && n !== el) { keep.push(n); n = n.parentElement; }
    /* الأزرار العايمة (position:fixed) جوه اللاب كانت بتقع فوق صف القوائم.
       بنحوّلها لزرار عايم في الركن تحت يمين، وبنرجّعها زي ما كانت عند الخروج. */
    var fx = el.querySelectorAll('*');
    for (i = 0; i < fx.length; i++) {
      if (getComputedStyle(fx[i]).position !== 'fixed') continue;
      var f = fx[i];
      isolated.push([f, f.style.getPropertyValue('display'), f.style.getPropertyPriority('display')]);
      f.__fsFix = ['top', 'left', 'right', 'bottom', 'z-index', 'transform'].map(function (k) {
        return [k, f.style.getPropertyValue(k), f.style.getPropertyPriority(k)];
      });
      f.style.setProperty('top', '8px', 'important');
      f.style.setProperty('left', 'auto', 'important');
      f.style.setProperty('right', '12px', 'important');
      f.style.setProperty('bottom', 'auto', 'important');
      f.style.setProperty('z-index', '6', 'important');
      /* العنصر ده عنده transform بيوسّطه (-نص العرض/الارتفاع) فبيطلع فوق الشاشة. */
      f.style.setProperty('transform', 'none', 'important');
    }
    /* عناصر الطالب إنها تختفي في الملء (عنوان الكارت وتلميحه): بتختفي بالكامل. */
    var hid = [];
    var own = el.querySelectorAll('[data-fs-hide]');
    for (i = 0; i < own.length; i++) hid.push(own[i]);
    /* عنوان الكارت وتلميحه بيكونوا إخوة للحاوية اللي بتكبر، مش جواها. */
    if (el.parentElement) {
      var sib = el.parentElement.querySelectorAll('[data-fs-hide]');
      for (i = 0; i < sib.length; i++) hid.push(sib[i]);
    }
    for (i = 0; i < hid.length; i++) {
      isolated.push([hid[i], hid[i].style.getPropertyValue('display'), hid[i].style.getPropertyPriority('display')]);
      hid[i].style.setProperty('display', 'none', 'important');
    }
    var all = el.querySelectorAll('*');
    for (i = 0; i < all.length; i++) {
      var x = all[i];
      if (keep.indexOf(x) > -1) continue;
      if (!prose(x)) continue;
      isolated.push([x, x.style.getPropertyValue('display'), x.style.getPropertyPriority('display')]);
      x.style.setProperty('display', 'none', 'important');
    }
  }

  function enter(el) {
    if (current === el) return;
    if (current) exit();
    current = el;
    savedScroll = window.scrollY || document.documentElement.scrollTop || 0;
    try { history.pushState({ azhFs: 1 }, ''); } catch (e) {}
    el.classList.add(ON);
    /* ستايل داخلي بـ!important: كروت الدروس عندها قواعد position:relative!important،
       فأي كلاس عادي بيخسر قدامها. بنحفظ القيم القديمة ونرجّعها عند الخروج. */
    saved = [];
    var STY = { position: 'fixed', inset: '0', zindex: '10000', margin: '0', width: '100vw',
                height: '100dvh', maxheight: '100dvh', padding: '60px 10px 10px', background: '#fff',
                overflow: 'auto', display: 'flex', flexdirection: 'column', alignitems: 'stretch',
                justifycontent: 'safe center',
                border: '0', borderradius: '0' };
    var MAP = { zindex: 'z-index', maxheight: 'max-height', flexdirection: 'flex-direction',
                alignitems: 'align-items', justifycontent: 'justify-content', borderradius: 'border-radius' };
    for (var k in STY) {
      var prop = MAP[k] || k;
      saved.push([prop, el.style.getPropertyValue(prop), el.style.getPropertyPriority(prop)]);
      el.style.setProperty(prop, STY[k], 'important');
    }
    document.documentElement.classList.add(LOCK);
    var close = document.querySelector('.' + CLOSE);
    if (!close) {
      close = document.createElement('button');
      close.className = CLOSE;
      close.type = 'button';
      close.setAttribute('aria-label', 'خروج من ملء الشاشة');
      close.textContent = '×';
      close.addEventListener('click', exit);
      document.body.appendChild(close);
    }
    close.style.display = 'flex';
    /* الوضع الأفقي اختياري وبإذن العنصر نفسه (data-fs-landscape="1")، ومش بنفرضه. */
    if (el.getAttribute('data-fs-landscape') === '1' && screen.orientation && screen.orientation.lock) {
      try { var p = screen.orientation.lock('landscape'); if (p && p.catch) p.catch(function () {}); } catch (e) {}
    }
    var b = el.querySelector('.' + BTN);
    if (b) b.setAttribute('aria-pressed', 'true');
    el.__fsBacking0 = backingOf(el);
    fire(el, true);
    /* بعد ما الطبقة تعيد رسم نفسها على الحدث، بنكبّر المشهد لو لسه صغير. */
    isolate(el, true);
    /* بعد ما العنوان والتلميح والشرح يختفوا المساحة بتكبر: بنبلّغ الطبقات تقيس تاني. */
    setTimeout(function () { if (current === el) fire(el, true); }, 30);
    setTimeout(function () { if (current === el) fit(el); }, 80);
    setTimeout(function () { if (current === el) fit(el); }, 400);
  }

  function exit() {
    if (!current) return;
    var el = current;
    current = null;
    el.classList.remove(ON);
    for (var i = 0; i < saved.length; i++) {
      var prop = saved[i][0];
      if (saved[i][1]) el.style.setProperty(prop, saved[i][1], saved[i][2] || ''); else el.style.removeProperty(prop);
    }
    saved = [];
    document.documentElement.classList.remove(LOCK);
    if (screen.orientation && screen.orientation.unlock) { try { screen.orientation.unlock(); } catch (e) {} }
    var close = document.querySelector('.' + CLOSE);
    if (close) close.style.display = 'none';
    var b = el.querySelector('.' + BTN);
    if (b) b.setAttribute('aria-pressed', 'false');
    isolate(el, false);
    var vs = el.querySelectorAll('canvas,svg');
    for (var j = 0; j < vs.length; j++) {
      vs[j].style.removeProperty('transform');
      vs[j].style.removeProperty('transform-origin');
      vs[j].style.removeProperty('will-change');
    }
    try { window.scrollTo(0, savedScroll); } catch (e) {}
    fire(el, false);
  }

  /* زر الرجوع في أندرويد: أول ضغطة تقفل الملء، والتانية تسيب الصفحة.
     بنستخدم pushState عند الدخول، فلما ييجي popstate بنقفل ونرجّع الحالة. */
  window.addEventListener('popstate', function () {
    if (current) {
      exit();
      try { history.pushState({ azhFs: 0 }, ''); } catch (e) {}
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && current) { e.preventDefault(); exit(); }
  });

  function addButton(el) {
    if (!el || el.querySelector('.' + BTN)) return;
    /* الهدف الجوّه هدف تاني (شكل جوه كارت لاب) مبياخدش زراره الخاص:
       زرار واحد للكارت الأب، وإلا بيبقى فيه زرارين فوق بعض. */
    if (el.parentElement && el.parentElement.closest(SEL)) return;
    var b = document.createElement('button');
    b.className = BTN;
    b.type = 'button';
    b.setAttribute('aria-label', 'ملء الشاشة');
    b.setAttribute('aria-pressed', 'false');
    b.title = 'ملء الشاشة';
    b.innerHTML = '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" focusable="false"><path d="M2 6V2h4M14 10v4h-4M14 6V2h-4M2 10v4h4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
    /* capture + stopPropagation: التطبيق عنده معالج كليك على مستوى الصفحة بيبلع
       الضغطة على الكروت، فلازم ناخدها قبل ما توصل له. */
    b.addEventListener('click', function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
      if (current === el) exit(); else enter(el);
    }, true);
    el.appendChild(b);
  }

  function scan() {
    css();
    var els = document.querySelectorAll(SEL);
    for (var i = 0; i < els.length; i++) addButton(els[i]);
  }

  function boot() {
    scan();
    var pending = null;
    var mo = new MutationObserver(function () {
      if (pending) return;
      pending = setTimeout(function () { pending = null; scan(); }, 250);
    });
    try { mo.observe(document.body, { childList: true, subtree: true }); } catch (e) {}
    window.addEventListener('azhar:figure-mounted', scan);
    /* ممنوع fire() هنا: هو نفسه بيبعت resize، فالاستدعاء الذاتي بيلف بلا نهاية. */
    window.addEventListener('resize', function () {
      if (current) {
        try { current.dispatchEvent(new CustomEvent('azhar:resize', { bubbles: true, detail: { el: current } })); } catch (e) {}
        setTimeout(function () { if (current) fit(current); }, 120);
      }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.AzharFullscreen = { enter: enter, exit: exit, fit: fit, backing: backingOf, current: function () { return current; }, scan: scan };
})();
