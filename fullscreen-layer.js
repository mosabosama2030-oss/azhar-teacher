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
    /* الطبقة اللي بترسم كابشنها جوه الكانفس بنفسها: كابشنها الـHTML بيتخفي. */
    '[data-fs-cap-inside] .an-atom-cap,[data-fs-cap-inside] [class$="-cap"]{display:none!important}',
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

  function fire(el, on, noSize) {
    /* بنبعت المساحة المتاحة جوه الحدث: الطبقة اللي بتعيد رسم الكانفس محتاجاها
       عشان ترسم على المقاس الكبير مش على مقاسها القديم.
       وعند الخروج مابنبعتش مقاس خالص (noSize): الطبقات بتقرا المقاس من الـDOM
       بنفسها، ولو بعتنا ليها مقاس الكارت وقت الخروج (وهو لسه واخد مقاس الملء
       من الكانفس المكبّر) بتفضل كبيرة، ولو بعتنا المقاس القديم بتحصل حلقة. */
    var pad = 12;
    var box = { on: on, el: el };
    if (!noSize) {
      box.width = (el.clientWidth || window.innerWidth) - pad;
      box.height = (el.clientHeight || window.innerHeight) - pad;
    }
    /* الترتيب مهم: 'resize' العادي من غير تفاصيل بيتبعت الأول. لو راح آخر حاجة،
       الطبقات اللي بتقرا e.detail بترجّع نفسها لوضع الكارت بعد ما كانت خدت مقاس
       الملء (bond كانت بتقفل على 247px بسبب ده بالظبط). */
    try { window.dispatchEvent(new Event('resize')); } catch (e) {}
    try { el.dispatchEvent(new CustomEvent('azhar:fullscreen', { bubbles: true, detail: box })); } catch (e) {}
    /* على العنصر بس: لما بنبعتها على window، e.target بيبقى window والطبقات
       اللي بتنده getComputedStyle(e.target) بترمي استثناء. */
    try { el.dispatchEvent(new CustomEvent('azhar:resize', { bubbles: true, detail: box })); } catch (e) {}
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
    unclampScene(el);
    var pad = 12;
    var availW = (el.clientWidth || window.innerWidth) - pad;
    var capH = el.__fsCapH || 0;
    var availH = (el.clientHeight || window.innerHeight) - pad - capH;
    var v = visual(el);
    if (!v) return null;
    /* مخرج يدوي: أي عنصر عليه data-fs-noscale مابنكبّرش بالـtransform، بس بنقصّه
       على المساحة المتاحة لو طالع بره الشادر. */
    if (el.querySelector('[data-fs-noscale="1"]')) {
      clearTransform(v);
      var c0 = clampScene(el, v, availH, availW);
      return { skipped: 'opt-out', clamped: c0 };
    }
    /* لو الطبقة أعادت رسم الكانفس بنفسها على المقاس الكامل، التكبير بيبقى ضرر
       (تكبير فوق رسم معمول صح). بنقارن الأبعاد الخلفية باللي كانت قبل الحدث. */
    if (v.tagName === 'CANVAS' && el.__fsBacking0 && backingOf(el) !== el.__fsBacking0) {
      clearTransform(v);
      var c1 = clampScene(el, v, availH, availW);
      return { skipped: 'layer-redraw', clamped: c1 };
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

  /* الكابشن في الملء: أي عنصر كلاسه فيه توكن بينتهي بـ-cap (.an-atom-cap،
     .an-bond-cap، .an-rx-cap، .an-redox-cap) بيتثبّت تحت الشاشة بعرضها وبنص أبيض
     على خلفية غامقة، بدل ما يتشال مع بلوكات الكلام. القاعدة عامة على أي طبقة،
     دلوقتي وبعدين، من غير ما نلمس كود أي طبقة. الطبقة اللي بترسم كابشنها جوه
     الكانفس بتعلّم نفسها data-fs-cap-inside فكابشنها الـHTML بيتخفي بدل ما يتثبّت. */
  var CAPSTYLE = { position: 'fixed', left: '0', right: '0', bottom: '0', top: 'auto',
                   width: '100%', 'z-index': '7', background: 'rgba(10,22,18,.82)', color: '#fff',
                   padding: '10px 14px', margin: '0', 'border-radius': '0', 'text-align': 'center',
                   'max-width': 'none', transform: 'none', 'box-sizing': 'border-box',
                   'font-size': '14px', 'line-height': '1.5' };

  function capEls(el) {
    var out = [], all = el.querySelectorAll('[class]');
    for (var i = 0; i < all.length; i++) {
      var toks = String(all[i].className || '').split(/\s+/), hit = false;
      for (var t = 0; t < toks.length; t++) if (/-cap$/.test(toks[t])) hit = true;
      if (hit) out.push(all[i]);
    }
    return out;
  }

  function pinCaps(el) {
    var list = capEls(el), capH = 0, inside = !!el.closest('[data-fs-cap-inside]');
    for (var i = 0; i < list.length; i++) {
      var c = list[i];
      isolated.push([c, c.style.getPropertyValue('display'), c.style.getPropertyPriority('display')]);
      if (inside) { c.style.setProperty('display', 'none', 'important'); continue; }
      c.__fsFix = [];
      for (var k in CAPSTYLE) {
        c.__fsFix.push([k, c.style.getPropertyValue(k), c.style.getPropertyPriority(k)]);
        c.style.setProperty(k, CAPSTYLE[k], 'important');
      }
      c.style.setProperty('display', 'block', 'important');
      capH = Math.max(capH, c.offsetHeight || 0);
    }
    el.__fsCapH = capH;
    el.__fsCapList = list;
    /* الشريط ثابت فوق المحتوى، فلازم نسيب مساحة تحته وإلا بيغطي آخر سطر في الطبقة. */
    if (capH && !inside) {
      el.__fsPadOld = [el.style.getPropertyValue('padding-bottom'), el.style.getPropertyPriority('padding-bottom')];
      el.style.setProperty('padding-bottom', (capH + 10) + 'px', 'important');
    }
    return capH;
  }

  /* حاوية المشهد في الملء مالهاش تطلع بره الشادر: بنقصّها على المساحة المتاحة
     (بعد ما الكابشن ياخد مساحته). بنحفظ القيم القديمة ونرجّعها عند الخروج. */
  /* القص بيتشال قبل كل قياس: الطبقة اللي بتقيس حاوية المشهد بنفسها لازم تشوف
     المساحة الحرة، مش القص اللي حطناه في اللفة اللي فاتت. */
  function unclampScene(el) {
    var save = el.__fsSceneSave;
    if (!save) return;
    var box = save[0];
    if (box && box.__fsFix) {
      for (var i = 0; i < box.__fsFix.length; i++) {
        var k = box.__fsFix[i];
        if (k[1]) box.style.setProperty(k[0], k[1], k[2] || ''); else box.style.removeProperty(k[0]);
      }
    }
    el.__fsSceneSave = null;
  }

  function clampScene(el, v, availH, availW) {
    var box = v.parentElement, save = el.__fsSceneSave;
    if (box && box !== el && !save) {
      save = el.__fsSceneSave = [box];
      var pr = ['max-height', 'overflow', 'height'];
      box.__fsFix = [];
      for (var i = 0; i < pr.length; i++) box.__fsFix.push([pr[i], box.style.getPropertyValue(pr[i]), box.style.getPropertyPriority(pr[i])]);
      box.style.setProperty('overflow', 'hidden', 'important');
    }
    if (save) save[0].style.setProperty('max-height', availH + 'px', 'important');
    var r = v.getBoundingClientRect();
    /* المساحة الفعلية للمشهد بتبدأ من مكانه هو: العنوان والشرائح اللي فوقه بياخدوا
       جزء من الشادر، فلو قِسنا على ارتفاع الحاوية بس المشهد بيطلع تحت الشاشة. */
    var room = Math.min(availH, (window.innerHeight || el.clientHeight) - r.top - 12 - (el.__fsCapH || 0));
    if (room < 120) room = availH;
    if (r.height > room + 1 && r.width > 0) {
      availH = room;
      var ratio = r.width / r.height;
      v.style.setProperty('height', availH + 'px', 'important');
      v.style.setProperty('width', Math.min(Math.round(availH * ratio), availW) + 'px', 'important');
      v.style.setProperty('max-height', availH + 'px', 'important');
      return Math.round(availH);
    }
    return null;
  }

  /* بعض الطبقات بتعيد بناء كابشنها بعد ما نثبّته، فبيرجع جوه الأب اللي عنده
     transform وبيقع في نص الشادر. بنعيد تثبيته في كل قياس. */
  function repin(el) {
    var list = el.__fsCapList || [];
    if (!list.length || el.closest('[data-fs-cap-inside]')) return;
    for (var i = 0; i < list.length; i++) {
      var c = list[i];
      if (!c || !c.parentNode) continue;
      var r = c.getBoundingClientRect();
      if (window.innerHeight - r.bottom <= 6 && Math.abs(r.height - c.offsetHeight) < 2) continue;
      if (c.parentNode !== document.body) {
        if (!c.__fsHome) c.__fsHome = [c.parentNode, c.nextSibling];
        document.body.appendChild(c);
      }
      for (var k in CAPSTYLE) c.style.setProperty(k, CAPSTYLE[k], 'important');
      c.style.setProperty('display', 'block', 'important');
    }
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
    /* الكابشن اللي اتنقل لـbody بيرجع مكانه بالظبط جوه الطبقة. */
    if (!on) {
      var cl = el.__fsCapList || [];
      for (i = 0; i < cl.length; i++) {
        var cc = cl[i];
        if (cc && cc.__fsHome) {
          var hm = cc.__fsHome;
          if (hm[1] && hm[1].parentNode === hm[0]) hm[0].insertBefore(cc, hm[1]);
          else hm[0].appendChild(cc);
          cc.__fsHome = null;
        }
      }
      return;
    }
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
    /* الكابشن بيتثبّت تحت الشاشة (أو بيتخفي لو الطبقة بترسمه جوه الكانفس). */
    var capList = capEls(el);
    pinCaps(el);
    for (i = 0; i < capList.length; i++) keep.push(capList[i]);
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
    /* سناب شوت لاين ستايل الكارت والكانفس قبل الملء: بنرجّعه بالحرف عند الخروج
       بدل ما نسيب الطبقة تشوف مقاس الملء وهي راجعة. */
    el.__fsSnap = [];
    var snapNodes = [el];
    var sv0 = el.querySelectorAll('canvas,svg');
    for (var si = 0; si < sv0.length; si++) snapNodes.push(sv0[si]);
    for (var ni = 0; ni < snapNodes.length; ni++) {
      var nd = snapNodes[ni], st = nd.style, rows = [];
      for (var pi = 0; pi < st.length; pi++) {
        var pn = st[pi];
        rows.push([pn, st.getPropertyValue(pn), st.getPropertyPriority(pn)]);
      }
      el.__fsSnap.push([nd, rows]);
    }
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
    /* opt-out للتخطيط: طبقة عليها data-fs-layout="self" بتظبط تخطيطها بنفسها في
       الملء، فبنعمل الحاوية fullscreen بس ونسيب display/flex/padding لها.
       باقي الطبقات مش بتحط الـattribute فمفيش أي تغيير عندها. */
    var selfLayout = el.getAttribute('data-fs-layout') === 'self';
    var LAYOUT = { display: 1, flexdirection: 1, alignitems: 1, justifycontent: 1, padding: 1 };
    if (selfLayout) {
      var LK = ['display', 'flex-direction', 'align-items', 'justify-content', 'padding'];
      for (var li = 0; li < LK.length; li++) el.style.removeProperty(LK[li]);
    }
    for (var k in STY) {
      if (selfLayout && LAYOUT[k]) continue;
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
    setTimeout(function () { if (current === el) fit(el); }, 900);
    /* بعض الطبقات بتربط مستمع 'azhar:fullscreen' بعد أول رسم، فالحدث الأول بيضيع
       عليها وبتفضل على مقاس الكارت. بنعيد الإرسال مرتين بعد ما تكون جاهزة. */
    setTimeout(function () { if (current === el) { fire(el, true); fit(el); } }, 700);
    setTimeout(function () { if (current === el) { fire(el, true); fit(el); } }, 1500);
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
    if (el.__fsSceneSave) {
      var sb = el.__fsSceneSave[0];
      if (sb && sb.__fsFix) for (var q = 0; q < sb.__fsFix.length; q++) {
        var kq = sb.__fsFix[q];
        if (kq[1]) sb.style.setProperty(kq[0], kq[1], kq[2] || ''); else sb.style.removeProperty(kq[0]);
      }
      sb.__fsFix = null; el.__fsSceneSave = null;
    }
    if (el.__fsPadOld) {
      if (el.__fsPadOld[0]) el.style.setProperty('padding-bottom', el.__fsPadOld[0], el.__fsPadOld[1] || '');
      else el.style.removeProperty('padding-bottom');
      el.__fsPadOld = null;
    }
    el.__fsCapH = 0;
    var vs = el.querySelectorAll('canvas,svg');
    for (var j = 0; j < vs.length; j++) {
      vs[j].style.removeProperty('transform');
      vs[j].style.removeProperty('transform-origin');
      vs[j].style.removeProperty('will-change');
    }
    /* رجّع اللاين ستايل زي ما كان بالحرف قبل ما الطبقات تقيس الـDOM. */
    if (el.__fsSnap) {
      for (var sn = 0; sn < el.__fsSnap.length; sn++) {
        var node = el.__fsSnap[sn][0], rr = el.__fsSnap[sn][1], have = {};
        for (var rj = 0; rj < rr.length; rj++) { have[rr[rj][0]] = 1; node.style.setProperty(rr[rj][0], rr[rj][1], rr[rj][2] || ''); }
        var now = [];
        for (var nj = 0; nj < node.style.length; nj++) now.push(node.style[nj]);
        for (var nk = 0; nk < now.length; nk++) if (!have[now[nk]]) node.style.removeProperty(now[nk]);
      }
      el.__fsSnap = null;
    }
    try { window.scrollTo(0, savedScroll); } catch (e) {}
    fire(el, false, true);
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
