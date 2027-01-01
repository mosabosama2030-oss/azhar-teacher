/* =====================================================================
   motion-science — طبقة الحركة لدروس العلوم (معلمة الأزهر)
   ---------------------------------------------------------------------
   ملف واحد مستقل: مفيش مكتبات، مفيش أي طلب شبكة، ومش بيلمس أي ملف من
   ملفات المحرك. بيسجّل نفسه على window.AzharScience.motion، وبيدوّر على
   أي حاجة في الصفحة تشبه درس العلوم ويضيف عليها الحركة، من غير ما تتغيّر
   بنية الصفحة ولا الـ markup.

   اللي بيعمله:
   ١) رسمات SVG بتترسم خط بحركة (stroke-dashoffset) جزء جزء.
   ٢) جزيئات canvas حقيقية: فقاعات غاز بتطلع، راسب بينزل ويستقر، دخان
      بيتفرّق، وتوهّج حراري بينبض.
   ٣) انتقال محسوس بين الأقسام ولما معمل/ودجت يفتح.
   ٤) رد فعل لكل عنصر بيتلمس (ضغطة)، وحركة مختلفة للإجابة الصح والغلط.
   ٥) ربط بالسكرول: الرسمة بتتحرك مع نزولها في الشاشة، وكل حاجة بتتوقف
      أول ما تخرج منها.
   ٦) أداء أولوية: سقف للجزيئات، transform/opacity بس، rAF واحد مشترك،
      ووقفة كاملة لما الصفحة تبقى مخفية. وبيحترم prefers-reduced-motion.

   التركيب:
     <script src="motion-science.js"></script>
     <script>AzharScience.motion.init();</script>   ← اختياري، بيهيّئ نفسه لوحده

   التوكنز والألوان من styles.css بتاع التطبيق، ونفس أسلوب lab-chem-language.js
   و lab-equations.js (IIFE + NS + styleOnce + ES5).
   ===================================================================== */
(function () {
  'use strict';

  var NS = (window.AzharScience = window.AzharScience || {});
  if (NS.motion && NS.motion.__ready) return;      /* محمّل مرتين؟ متعملش حاجة */

  /* ------------------------------ ٠) التوكنز ------------------------------ */
  var T = {
    emerald: '#0c3a2d', emerald2: '#15523f', emerald3: '#1d6b52',
    gold: '#c8a53c', gold2: '#e2c268', goldSoft: '#efdca6',
    cream: '#f7f4ec', ink: '#12211b', muted: '#6c7c74',
    ok: '#2f7d5d', danger: '#b4452f'
  };

  /* ------------------------------ ١) الإعدادات ------------------------------ */
  var CFG = {
    maxPerField: 64,        /* سقف الجزيئات في الرسمة الواحدة */
    maxGlobal: 190,         /* سقف الجزيئات في الصفحة كلها */
    dprCap: 2,              /* مش بنرفع الدقة فوق ٢× */
    drawMs: 430,            /* مدة رسم العنصر الواحد */
    drawStagger: 55,        /* الفرق بين عنصر وعنصر جوه نفس الخطوة */
    stepLeadMs: 90,         /* مهلة قبل ما الخطوة تبدأ ترسم */
    parallax: 7,            /* أقصى إزاحة بصرية مع السكرول (px) */
    pressMs: 150,
    heatAlpha: 0.22
  };

  /* ------------------------------ ٢) CSS ------------------------------ */
  var CSS_ID = 'azs-motion-css';
  var CSS = [
    /* --- ضغطة اللمس --- */
    '.ms-press{transform:scale(.972)!important;transition:transform .12s cubic-bezier(.22,.72,.18,1)!important}',

    /* --- دخول القسم/المقطع: صعود متتابع --- */
    '.ms-stage-in{position:relative}',
    '.ms-rise{animation:ms-rise .62s cubic-bezier(.34,1.56,.64,1) both;animation-delay:calc(var(--ms-i,0) * 52ms)}',
    '@keyframes ms-rise{from{opacity:0;transform:translate3d(0,14px,0) scale(.972)}to{opacity:1;transform:none}}',
    '.ms-sheen{position:absolute;inset-inline:0;top:0;height:2px;pointer-events:none;overflow:hidden;border-radius:2px}',
    '.ms-sheen::after{content:"";display:block;height:100%;width:38%;',
    'background:linear-gradient(90deg,transparent,' + T.gold2 + ',transparent);',
    'animation:ms-sheen 1.05s cubic-bezier(.3,.7,.2,1) both}',
    '@keyframes ms-sheen{from{transform:translate3d(-110%,0,0);opacity:.95}to{transform:translate3d(320%,0,0);opacity:0}}',

    /* --- فتح معمل/ودجت --- */
    '.ms-hostin{animation:ms-bloom .6s cubic-bezier(.34,1.56,.64,1) both}',
    '.ms-bloom{animation:ms-bloom .58s cubic-bezier(.34,1.56,.64,1) both}',
    '@keyframes ms-bloom{from{opacity:0;transform:scale(.94) translate3d(0,10px,0)}to{opacity:1;transform:none}}',

    /* --- إجابة صح: ارتداد + حلقة ذهبية --- */
    '.ms-ok{animation:ms-bounce .52s cubic-bezier(.2,.9,.2,1) both}',
    '@keyframes ms-bounce{0%{transform:scale(1)}28%{transform:scale(1.035)}52%{transform:scale(.995)}74%{transform:scale(1.012)}100%{transform:scale(1)}}',
    '.opt{position:relative}',
    '.ms-ring::after{content:"";position:absolute;inset:-4px;border-radius:inherit;pointer-events:none;',
    'border:2px solid rgba(200,165,60,.6);animation:ms-ring .72s ease-out both}',
    '@keyframes ms-ring{from{opacity:.9;transform:scale(.975)}to{opacity:0;transform:scale(1.05)}}',

    /* --- إجابة غلط: اهتزاز خفيف --- */
    '.ms-no{animation:ms-shake .44s cubic-bezier(.36,.07,.19,.97) both}',
    '@keyframes ms-shake{10%,90%{transform:translate3d(-2px,0,0)}20%,80%{transform:translate3d(3px,0,0)}',
    '30%,50%,70%{transform:translate3d(-5px,0,0)}40%,60%{transform:translate3d(5px,0,0)}100%{transform:none}}',

    /* --- لمس جزء في الرسمة --- */
    '.ms-tap{animation:ms-tap .36s ease-out both}',
    '@keyframes ms-tap{0%{filter:drop-shadow(0 0 0 rgba(200,165,60,0))}45%{filter:drop-shadow(0 0 6px rgba(200,165,60,.85))}100%{filter:drop-shadow(0 0 0 rgba(200,165,60,0))}}',

    /* --- طبقة الجزيئات --- */
    '.ms-layer{position:absolute;pointer-events:none;z-index:2;overflow:hidden}',
    '.ms-layer canvas{display:block;width:100%;height:100%}',

    /* --- الرسمة نفسها: شفافية الرسم الوهمي بتزيد مع الرسم --- */
    '.fig.ms-live .fig-ghost{transition:opacity .8s linear}',

    /* --- رسمة عبارة عن صورة (img) زي صفحات التطبيق الحقيقية --- */
    '.ms-imgfig{position:relative;overflow:hidden;border-radius:12px}',
    '.ms-imgfig .ms-cam,.ms-imgfig .ms-cam-in,.ms-imgfig .ms-cam-shake{position:absolute;inset:0}',
    '.ms-imgfig .ms-plane{position:absolute;inset:0;overflow:hidden}',
    '.ms-imgfig .ms-plane>img{position:absolute;inset:0;width:100%!important;height:100%!important;max-width:none!important;object-fit:cover;display:block}',
    '.ms-imgfig .ms-plane>img.ms-img-in{animation:ms-wipe .95s cubic-bezier(.22,.72,.18,1) both}',
    '@keyframes ms-wipe{from{clip-path:inset(0 0 100% 0);transform:scale(1.07);opacity:.3}60%{opacity:1}to{clip-path:inset(0);transform:scale(1);opacity:1}}',
    '.ms-imgfig .ms-plane>img.ms-ken{animation:ms-ken 24s ease-in-out infinite alternate}',
    '@keyframes ms-ken{from{transform:scale(1) translate3d(0,0,0)}to{transform:scale(1.06) translate3d(-1.5%,-2%,0)}}',
    '@media (prefers-reduced-motion:reduce){.ms-imgfig .ms-plane>img{animation:none!important;clip-path:none!important;transform:none!important}}',

    /* ===== الكاميرا ثلاثية الأبعاد والطبقات ===== */
    '.ms-cam{position:relative;perspective:820px;perspective-origin:50% 46%;transform-style:preserve-3d}',
    '.ms-cam-in{position:relative;transform-style:preserve-3d;will-change:transform}',
    '.ms-cam-shake{position:relative;transform-style:preserve-3d}',
    '.ms-l{position:absolute;inset:0;pointer-events:none;transform-style:preserve-3d;will-change:transform}',
    '.ms-plane{position:relative;transform-style:preserve-3d}',
    /* غبار خلفي: نقطتين بمقاسين، حركة transform بس */
    '.ms-dust{position:absolute;inset:-18%;',
    'background-image:radial-gradient(circle,rgba(200,165,60,.55) 0 .9px,transparent 1.6px),',
    'radial-gradient(circle,rgba(12,58,45,.30) 0 .8px,transparent 1.5px);',
    'background-size:29px 29px,43px 43px;background-position:0 0,11px 17px;opacity:.34;',
    'animation:ms-drift 26s linear infinite alternate}',
    '@keyframes ms-drift{from{transform:translate3d(-2%,1%,0)}to{transform:translate3d(3%,-3%,0)}}',
    '.ms-dust2{position:absolute;inset:-14%;',
    'background-image:radial-gradient(circle,rgba(255,255,255,.85) 0 1.1px,transparent 1.9px),',
    'radial-gradient(circle,rgba(226,194,104,.55) 0 .9px,transparent 1.6px);',
    'background-size:37px 37px,53px 53px;background-position:5px 7px,19px 3px;opacity:.42;',
    'animation:ms-drift2 16s linear infinite alternate}',
    '@keyframes ms-drift2{from{transform:translate3d(2%,2%,0)}to{transform:translate3d(-3%,-2%,0)}}',
    /* أشعة ضوء من المصدر — conic بدون blur */
    '.ms-rays{position:absolute;inset:-34%;opacity:.85;',
    'background:conic-gradient(from 0deg at 50% 52%,',
    'transparent 0 6%,rgba(226,194,104,.30) 8%,transparent 11%,',
    'transparent 19%,rgba(226,194,104,.20) 21.5%,transparent 25%,',
    'transparent 34%,rgba(12,58,45,.10) 37%,transparent 41%,',
    'transparent 52%,rgba(226,194,104,.24) 55%,transparent 58%,',
    'transparent 68%,rgba(226,194,104,.16) 71%,transparent 75%,',
    'transparent 84%,rgba(12,58,45,.08) 87%,transparent 91%,transparent 100%);',
    '-webkit-mask-image:radial-gradient(closest-side,#000 8%,rgba(0,0,0,.55) 42%,transparent 76%);',
    'mask-image:radial-gradient(closest-side,#000 8%,rgba(0,0,0,.55) 42%,transparent 76%);',
    'animation:ms-spin 44s linear infinite}',
    '@keyframes ms-spin{from{transform:rotate(0)}to{transform:rotate(360deg)}}',
    /* هالة لونية بتتبدّل بالتلاشي (مش تبديل فجائي) */
    '.ms-glow{position:absolute;inset:-10%;opacity:0;transition:opacity .8s linear;pointer-events:none}',
    '.ms-vig{position:absolute;inset:-6%;background:radial-gradient(ellipse at 50% 52%,transparent 42%,rgba(12,58,45,.055) 78%,rgba(12,58,45,.10) 100%);pointer-events:none}',
    '.ms-glow.on{opacity:1}',
    '.ms-glow.warm{background:radial-gradient(circle at 50% 74%,rgba(226,194,104,.26),rgba(200,165,60,.08) 42%,transparent 70%)}',
    '.ms-glow.cool{background:radial-gradient(circle at 50% 70%,rgba(29,107,82,.22),rgba(12,58,45,.08) 45%,transparent 72%)}',
    /* وميض قصير */
    '.ms-flash{position:absolute;inset:0;pointer-events:none;opacity:0;',
    'background:radial-gradient(circle at 50% 52%,rgba(255,252,240,.92),rgba(255,252,240,0) 62%)}',
    '.ms-flash.on{animation:ms-flash .30s ease-out both}',
    '@keyframes ms-flash{0%{opacity:.0}18%{opacity:.75}100%{opacity:0}}',
    /* اهتزاز الكاميرا */
    '.ms-cam-shake.ms-quake{animation:ms-quake .34s cubic-bezier(.36,.07,.19,.97) both}',
    '@keyframes ms-quake{0%,100%{transform:translate3d(0,0,0) rotate(0)}',
    '12%{transform:translate3d(-3px,2px,0) rotate(-.35deg)}',
    '28%{transform:translate3d(4px,-2px,0) rotate(.4deg)}',
    '46%{transform:translate3d(-3px,1px,0) rotate(-.28deg)}',
    '64%{transform:translate3d(2px,-1px,0) rotate(.2deg)}',
    '82%{transform:translate3d(-1px,1px,0) rotate(-.1deg)}}',
    /* قطع المشهد بين الأقسام */
    '.stage.ms-swap{animation:ms-swap .30s cubic-bezier(.22,.72,.18,1) both}',
    '@keyframes ms-swap{0%{transform:perspective(900px) translateZ(-26px) scale(.988);opacity:.55}100%{transform:none;opacity:1}}',

    '.ms-roll{animation:ms-roll .5s cubic-bezier(.34,1.56,.64,1) both}',
    '@keyframes ms-roll{0%{transform:rotateX(-72deg) scale(.9);opacity:.45}60%{opacity:1}100%{transform:none;opacity:1}}',
    '.ms-roll,.ms-cam,.ms-cam-in{transform-style:preserve-3d}',

    /* --- reduced-motion: كل حاجة ساكنة ونضيفة --- */
    '@media (prefers-reduced-motion:reduce){',
    '.ms-rise,.ms-bloom,.ms-ok,.ms-no,.ms-tap,.ms-sheen::after,.ms-dust,.ms-dust2,.ms-rays,.ms-flash.on,.ms-cam-shake.ms-quake,.stage.ms-swap{animation:none!important}',
    '.ms-press{transform:none!important}',
    '.ms-sheen,.ms-layer{display:none!important}',
    '.ms-ring::after{display:none!important}',
    '.ms-rise{opacity:1!important;transform:none!important}',
    '}'
  ].join('');

  function styleOnce() {
    if (document.getElementById(CSS_ID)) return;
    var st = document.createElement('style');
    st.id = CSS_ID;
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  /* ------------------------------ ٣) أدوات ------------------------------ */
  var SVG_NS = 'http://www.w3.org/2000/svg';
  function qsa(sel, root) {
    try { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
    catch (e) { return []; }
  }
  /* --- الصفحة الحقيقية: صور في <figure> جوه #focus-body، ومعامل في [data-science-lab] --- */
  var FIG_SEL = '.fig,.fig-wrap,#focus-body figure';
  var HOST_SEL = '[data-science-lab],[data-science-widget],#labhost,#widgethost';
  function figCandidates(root) {
    var raw = qsa(FIG_SEL, root || document), out = [], i, j;
    for (i = 0; i < raw.length; i++) {
      var el = raw[i];
      if (el.__msFig) continue;
      if (!el.querySelector('svg,img')) continue;
      var p = el.parentElement, nested = false;
      for (j = 0; j < 6 && p; j++) { if (p.__msFig) { nested = true; break; } p = p.parentElement; }
      if (!nested) out.push(el);
    }
    return out;
  }
  /* المعامل والودجت بتعيد رسم نفسها؛ منلمسش أولادها ومنحطّهاش جوه كاميرا */
  function hostCandidates(root) {
    var raw = qsa(HOST_SEL, root || document), out = [], i, j;
    for (i = 0; i < raw.length; i++) {
      var el = raw[i];
      if (el.__msHost) continue;
      var p = el.parentElement, nested = false;
      for (j = 0; j < 4 && p; j++) { if (p.__msHost) { nested = true; break; } p = p.parentElement; }
      if (!nested) out.push(el);
    }
    return out;
  }

  function closest(el, sel) {
    if (!el || el.nodeType !== 1) return null;
    if (el.closest) { try { return el.closest(sel); } catch (e) {} }
    while (el && el.nodeType === 1) {
      if (matches(el, sel)) return el;
      el = el.parentNode;
    }
    return null;
  }
  function matches(el, sel) {
    var f = el.matches || el.msMatchesSelector || el.webkitMatchesSelector;
    try { return f ? f.call(el, sel) : false; } catch (e) { return false; }
  }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function now() { return (window.performance && performance.now) ? performance.now() : Date.now(); }
  function once(el, key) { if (!el || el[key]) return false; el[key] = 1; return true; }

  /* ------------------------- ٤) نبضة واحدة للصفحة -------------------------
     كل الحركات (رسم، جزيئات، سكرول) بتمشي على rAF واحد. لو مفيش شغل،
     اللوب بيقف خالص — مهم على موبايل متوسط. */
  var tasks = [];
  var rafId = 0, lastT = 0;

  function addTask(fn) {
    if (tasks.indexOf(fn) >= 0) return fn;
    tasks.push(fn);
    start();
    return fn;
  }
  function dropTask(fn) {
    var i = tasks.indexOf(fn);
    if (i >= 0) tasks.splice(i, 1);
  }
  function start() {
    if (rafId || document.hidden) return;
    lastT = now();
    rafId = requestAnimationFrame(loop);
  }
  function loop(t) {
    rafId = 0;
    var dt = Math.min(34, Math.max(0, t - lastT));
    lastT = t;
    var list = tasks.slice();
    for (var i = 0; i < list.length; i++) {
      var keep = true;
      try { keep = list[i](dt, t); } catch (e) { keep = false; }
      if (keep === false) dropTask(list[i]);
    }
    if (tasks.length) start();
  }
  function wake() { if (tasks.length) start(); }
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
    } else {
      start();
    }
  });

  /* حركة مؤقتة (tween) على نفس اللوب */
  function tween(dur, delay, step, done) {
    var t0 = -1;
    var fn = function (dt, t) {
      if (t0 < 0) t0 = t + (delay || 0);
      var p = (t - t0) / dur;
      if (p < 0) return true;
      if (p > 1) p = 1;
      try { step(p); } catch (e) {}
      if (p >= 1) { if (done) { try { done(); } catch (e2) {} } return false; }
      return true;
    };
    return addTask(fn);
  }
  function easeOut(p) { return 1 - Math.pow(1 - p, 3); }
  function easeInOut(p) { return p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; }

  /* ======================= ٥) الرسم خط بحركة (SVG) =======================
     كل شكل ليه طول (getTotalLength). بنحطه مخفي بالـ dashoffset وبنرجّعه
     لصفر بحركة — فالخط بيرسم نفسه. الأشكال المليانة (fill) بتظهر شفافية
     بعد ما حدّها يخلص، والنص بيطلع لفوق شوية. */
  var DRAWABLE = 'path,line,polyline,polygon,circle,ellipse,rect';
  var SKIP_IN = 'defs,clipPath,mask,marker,pattern,symbol,.fig-ghost,.wires,.ms-layer';

  function lengthOf(el) {
    var L = 0;
    try { if (el.getTotalLength) L = el.getTotalLength(); } catch (e) { L = 0; }
    if ((!L || !isFinite(L)) && el.getBBox) {
      try {
        var b = el.getBBox();
        L = 2 * (b.width + b.height);
      } catch (e2) { L = 0; }
    }
    return (L && isFinite(L)) ? L : 0;
  }

  function prepSvg(svg) {
    if (!svg || svg.__msPrep) return null;
    svg.__msPrep = 1;
    var items = [];
    var nodes = qsa(DRAWABLE, svg);
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (closest(el, SKIP_IN)) continue;
      if (el.getAttribute('data-ms-nodraw') != null) continue;
      var st = el.getAttribute('stroke');
      var sw = parseFloat(el.getAttribute('stroke-width') || '1');
      var fill = el.getAttribute('fill');
      var dashAttr = el.getAttribute('stroke-dasharray');
      var hasStroke = !!st && st !== 'none' && sw > 0 && !dashAttr;
      var hasFill = !!fill && fill !== 'none';
      var op = parseFloat(el.getAttribute('fill-opacity'));
      if (isFinite(op) && op <= 0.02 && !hasStroke) continue;
      if (!hasStroke && !hasFill) continue;
      var L = hasStroke ? lengthOf(el) : 0;
      if (hasStroke && L <= 0.5) hasStroke = false;
      var itm = { el: el, L: L, stroke: hasStroke, fill: hasFill, fo: isFinite(op) ? op : 1, text: false };
      items.push(itm);
      touched.push(itm);
    }
    var texts = qsa('text,tspan', svg);
    for (var k = 0; k < texts.length; k++) {
      if (closest(texts[k], SKIP_IN)) continue;
      var tItm = { el: texts[k], L: 0, stroke: false, fill: false, fo: 1, text: true };
      items.push(tItm);
      touched.push(tItm);
    }
    if (!items.length) return null;

    /* الحالة الابتدائية: الخط مشفّر، والملوّن شفاف */
    for (var j = 0; j < items.length; j++) {
      var it = items[j];
      try {
        if (it.stroke) {
          it.el.style.strokeDasharray = it.L + ' ' + it.L;
          it.el.style.strokeDashoffset = it.L;
        }
        if (it.fill) it.el.style.fillOpacity = 0;
        if (it.text) { it.el.style.opacity = 0; it.el.style.transform = 'translateY(4px)'; }
      } catch (e3) {}
    }
    svg.__msItems = items;
    return items;
  }

  function drawItem(it, done) {
    var dur = CFG.drawMs * (it.L ? clamp(it.L / 260, 0.55, 1.5) : 0.7);
    tween(dur, 0, function (p) {
      var e = easeOut(p);
      if (it.stroke) {
        it.el.style.strokeDashoffset = (it.L * (1 - e)).toFixed(2);
      }
      if (it.fill) {
        /* الملوّن بيظهر بعد ما ٤٥٪ من الحد يتم */
        var q = clamp((p - 0.45) / 0.55, 0, 1);
        it.el.style.fillOpacity = (it.fo * easeOut(q)).toFixed(3);
      }
      if (it.text) {
        it.el.style.opacity = e.toFixed(3);
        it.el.style.transform = 'translateY(' + (4 * (1 - e)).toFixed(2) + 'px)';
      }
    }, done);
  }

  function drawGroup(group, done) {
    if (!group) { if (done) done(); return; }
    if (group.__msDrawn) { if (done) done(); return; }
    group.__msDrawn = 1;
    var list = group.__msItems;
    if (!list) {
      list = [];
      var nodes = qsa(DRAWABLE + ',text,tspan', group);
      for (var i = 0; i < nodes.length; i++) {
        var el = nodes[i];
        if (closest(el, SKIP_IN)) continue;
        var isT = /^(text|tspan)$/i.test(el.tagName);
        var st = el.getAttribute('stroke');
        var fill = el.getAttribute('fill');
        var sw = parseFloat(el.getAttribute('stroke-width') || '1');
        var hs = !!st && st !== 'none' && sw > 0 && !el.getAttribute('stroke-dasharray');
        var L = hs ? lengthOf(el) : 0;
        if (hs && L > 0.5) {
          try { el.style.strokeDasharray = L + ' ' + L; el.style.strokeDashoffset = L; } catch (e) {}
        }
        var hf = !!fill && fill !== 'none';
        if (hf) { try { el.style.fillOpacity = 0; } catch (e2) {} }
        var op = parseFloat(el.getAttribute('fill-opacity'));
        if (!hs && !hf && !isT) continue;
        var it = { el: el, L: L, stroke: hs && L > 0.5, fill: hf, fo: isFinite(op) ? op : 1, text: isT && !hs && !hf };
        list.push(it);
        touched.push(it);
      }
      group.__msItems = list;
    }
    var n = list.length, left = n;
    if (!n) { if (done) done(); return; }
    for (var k = 0; k < n; k++) {
      (function (it, kk) {
        drawItemWithDelay(it, kk * CFG.drawStagger, function () {
          left--;
          if (left === 0 && done) done();
        });
      })(list[k], k);
    }
  }

  function drawItemWithDelay(it, delay, done) {
    if (!delay) { drawItem(it, done); return; }
    var dur = CFG.drawMs * (it.L ? clamp(it.L / 260, 0.55, 1.5) : 0.7);
    tween(dur, delay, function (p) {
      var e = easeOut(p);
      if (it.stroke) it.el.style.strokeDashoffset = (it.L * (1 - e)).toFixed(2);
      if (it.fill) {
        var q = clamp((p - 0.45) / 0.55, 0, 1);
        it.el.style.fillOpacity = (it.fo * easeOut(q)).toFixed(3);
      }
      if (it.text) {
        it.el.style.opacity = e.toFixed(3);
        it.el.style.transform = 'translateY(' + (4 * (1 - e)).toFixed(2) + 'px)';
      }
    }, done);
  }

  /* ---------------------- ٦) نوع الرسمة من كلامها ---------------------- */
  function normAr(s) {
    return String(s || '')
      .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
      .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
      .replace(/\s+/g, ' ');
  }
  var KEY = {
    gas: ['غاز', 'فقاع', 'فقاعات', 'تصاعد', 'يتصاعد', 'طالع', 'هيدروجين', 'اكسجين', 'كربون', 'شظيه'],
    precip: ['راسب', 'ترسيب', 'رواسب', 'القاع', 'تكلس', 'تكلسات', 'كلوريد الفضه', 'بيقع'],
    smoke: ['دخان', 'ادخنه', 'ابخره', 'بخار'],
    heat: ['حراره', 'حرار', 'احتراق', 'يشتعل', 'لهب', 'توهج', 'شرر', 'تسخين', 'سخن', 'ضوء', 'بيشتعل']
  };
  function lessonText(svg) {
    /* مشغّل الدرس بيحط كلام كل خطوة في SEGMENTS — بنقراه لو موجود */
    var out = '';
    try {
      var id = (svg && svg.id) || '';
      var segs = window.SEGMENTS;
      if (!segs || !segs.length || !id) return out;
      var key = id.replace(/^fig-/, '');
      for (var i = 0; i < segs.length; i++) {
        if (segs[i] && segs[i].id === key) {
          out += ' ' + (segs[i].title || '');
          var st = segs[i].figure && segs[i].figure.steps;
          if (st) for (var k = 0; k < st.length; k++) out += ' ' + (st[k].c || '') + ' ' + (st[k].n || '');
          break;
        }
      }
    } catch (e) {}
    return out;
  }

  function profilesOf(figEl) {
    var svg0 = figEl.querySelector('svg');
    var txt = normAr((figEl.textContent || '') + ' ' + (svg0 ? svg0.getAttribute('aria-label') : '') + ' ' + lessonText(svg0));
    var score = {};
    for (var k in KEY) {
      var n = 0, arr = KEY[k];
      for (var i = 0; i < arr.length; i++) {
        var idx = txt.indexOf(arr[i]);
        while (idx >= 0) { n++; idx = txt.indexOf(arr[i], idx + arr[i].length); }
      }
      score[k] = n;
    }
    var out = [];
    var material = score.precip >= score.gas ? 'precip' : 'gas';
    if (score.precip > 0 && score.precip >= score.gas) out.push('precip');
    else if (score.gas > 0) out.push('gas');
    if (score.smoke > 0 && out.indexOf('smoke') < 0 && score.smoke >= score[material]) out = ['smoke'];
    if (score.heat > 0) out.push('heat');
    return out;
  }

  /* ---------------------- ٧) مين الوعاء في الرسمة ----------------------
     بنلاقي أكبر شكل مغلق في النص (دورق/أنبوبة) ونستخدمه كمنطقة انطلاق
     للفقاعات والراسب. لو ملقيناش، بنستخدم عمود في النص. */
  function vesselOf(svg) {
    /* الوعاء لازم: جوه الرسمة، عرضه معقول، وطوله أكتر من عرضه (دورق/أنبوبة/كأس).
       لو مفيش، بنرجّع null — يعني مفيش فقاعات ولا راسب في الرسمة دي. */
    try {
      var vb = svg.viewBox && svg.viewBox.baseVal;
      var W = (vb && vb.width) || 360, H = (vb && vb.height) || 200;
      var nodes = qsa('path,rect,polygon,ellipse', svg);
      var best = null;
      for (var i = 0; i < nodes.length; i++) {
        var el = nodes[i];
        if (closest(el, SKIP_IN)) continue;
        var b;
        try { b = el.getBBox(); } catch (e) { continue; }
        if (!b || !b.width || !b.height) continue;
        if (b.x < -1 || b.y < -1 || b.x + b.width > W + 1 || b.y + b.height > H + 1) continue;
        if (b.width < W * 0.13 || b.width > W * 0.46) continue;
        if (b.height < H * 0.24 || b.height > H * 0.88) continue;
        var ratio = b.height / b.width;
        if (ratio < 0.9 || ratio > 2.6) continue;
        var area = b.width * b.height;
        if (!best || area > best.area) best = { area: area, b: b };
      }
      if (!best) return null;
      var bb = best.b;
      return {
        x0: clamp(bb.x / W, 0, 1), y0: clamp(bb.y / H, 0, 1),
        x1: clamp((bb.x + bb.width) / W, 0, 1), y1: clamp((bb.y + bb.height) / H, 0, 1)
      };
    } catch (e2) { return null; }
  }

  /* ======================= ٨) جزيئات canvas =======================
     فيزياء بسيطة: فقاعة بتطلع بسرعة ثابتة وتتمايل، راسب بيقع بالجذب
     ويثبت في القاع، دخان بيطلع ويتمدّد ويدوب. مفيش صور ولا فيديو. */
  var live = 0;                    /* عدد الجزيئات في الصفحة كلها */
  var fields = [];

  function Field(host, svg, profiles, region) {
    this.host = host;
    this.fig = host;
    this.svg = svg;
    this.profiles = profiles;
    this.region = region || { x0: 0.40, y0: 0.20, x1: 0.60, y1: 0.68 };
    this.parts = [];
    this.settled = [];
    this.acc = { gas: 0, precip: 0, smoke: 0 };
    this.burst = 0;
    this.t = 0;
    this.age = 0;
    this.phase = Math.random() * 6.28;
    this.visible = false;
    this.running = false;
    this.w = 0; this.h = 0; this.dpr = 1;

    var layer = document.createElement('div');
    layer.className = 'ms-layer';
    layer.setAttribute('aria-hidden', 'true');
    var cv = document.createElement('canvas');
    layer.appendChild(cv);
    host.appendChild(layer);
    this.plane = !!host.__msPlane;
    this.layer = layer;
    this.canvas = cv;
    this.ctx = cv.getContext('2d');
    this.sync();
    fields.push(this);
  }

  Field.prototype.sync = function () {
    try {
      var sw = (this.plane ? this.host.clientWidth : this.svg.offsetWidth) || this.svg.clientWidth;
      var sh = (this.plane ? this.host.clientHeight : this.svg.offsetHeight) || this.svg.clientHeight;
      if (!sw || !sh) return;
      this.layer.style.left = this.plane ? '0px' : (this.svg.offsetLeft || 0) + 'px';
      this.layer.style.top = this.plane ? '0px' : (this.svg.offsetTop || 0) + 'px';
      this.layer.style.width = sw + 'px';
      this.layer.style.height = sh + 'px';
      var dpr = Math.min(CFG.dprCap, window.devicePixelRatio || 1);
      if (sw === this.w && sh === this.h && dpr === this.dpr) return;
      this.w = sw; this.h = sh; this.dpr = dpr;
      this.canvas.width = Math.round(sw * dpr);
      this.canvas.height = Math.round(sh * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.clear();
      this.draw();
    } catch (e) {}
  };

  Field.prototype.clear = function () {
    try { this.ctx.clearRect(0, 0, this.w, this.h); } catch (e) {}
  };

  Field.prototype.start = function () {
    if (this.running || !this.profiles.length) return;
    this.running = true;
    var self = this;
    this.task = addTask(function (dt) { return self.step(dt); });
  };
  Field.prototype.stop = function () {
    this.running = false;
    if (this.task) { dropTask(this.task); this.task = null; }
    this.clear();
  };
  Field.prototype.reset = function () {
    live = Math.max(0, live - this.parts.length);
    this.parts.length = 0;
    this.settled.length = 0;
    this.burst = 0;
    this.age = 0;
    this.acc = { gas: 0, precip: 0, smoke: 0 };
  };

  Field.prototype.step = function (dt) {
    if (!this.running || !this.visible || document.hidden) return true;
    if (!this.w || !this.h) return true;
    var s = dt / 1000;
    this.t += s;
    this.age += s;
    this.phase += s * 2.2;
    var R = this.region, w = this.w, h = this.h;

    /* --- إطلاق --- */
    var has = this.profiles;
    if (has.indexOf('gas') >= 0) {
      this.acc.gas += s * 6;
      while (this.acc.gas >= 1) {
        this.acc.gas -= 1;
        if (this.parts.length < CFG.maxPerField && live < CFG.maxGlobal) {
          var gw = (R.x1 - R.x0) * w;
          this.parts.push({
            k: 'gas',
            x: R.x0 * w + gw * (0.22 + Math.random() * 0.56),
            y: (R.y1 - 0.02) * h,
            vy: -(h * (0.10 + Math.random() * 0.07)),
            r: 1.4 + Math.random() * 2.3,
            ph: Math.random() * 6.28,
            life: 0, max: 1.6 + Math.random() * 1.6,
            top: (R.y0 + 0.03) * h
          });
          live++;
        }
      }
    }
    if (has.indexOf('precip') >= 0) {
      this.burst += s;
      if (this.burst < 1.45) {
        this.acc.precip += s * 22;
        while (this.acc.precip >= 1) {
          this.acc.precip -= 1;
          if (this.parts.length < CFG.maxPerField && live < CFG.maxGlobal) {
            var pw = (R.x1 - R.x0) * w;
            this.parts.push({
              k: 'p',
              x: R.x0 * w + pw * (0.2 + Math.random() * 0.6),
              y: (R.y0 + 0.10) * h,
              vy: h * 0.02,
              r: 1.15 + Math.random() * 1.7,
              life: 0, max: 4
            });
            live++;
          }
        }
      }
    }
    if (has.indexOf('smoke') >= 0) {
      this.acc.smoke += s * 5;
      while (this.acc.smoke >= 1) {
        this.acc.smoke -= 1;
        if (this.parts.length < CFG.maxPerField && live < CFG.maxGlobal) {
          this.parts.push({
            k: 's',
            x: (R.x0 + (R.x1 - R.x0) * 0.5) * w + (Math.random() - 0.5) * 10,
            y: (R.y0 + 0.04) * h,
            vy: -(h * (0.05 + Math.random() * 0.05)),
            r: 3 + Math.random() * 3,
            ph: Math.random() * 6.28,
            life: 0, max: 2.2 + Math.random() * 1.6
          });
          live++;
        }
      }
    }

    /* --- حركة --- */
    var floorY = (R.y1 - 0.035) * h;
    for (var i = this.parts.length - 1; i >= 0; i--) {
      var p = this.parts[i];
      p.life += s;
      if (p.k === 'gas') {
        p.y += p.vy * s;
        p.x += Math.sin(this.phase * 1.6 + p.ph) * 9 * s;
        if (p.y <= p.top || p.life > p.max) { this.parts.splice(i, 1); live--; }
      } else if (p.k === 'p') {
        p.vy += h * 0.55 * s;
        p.y += p.vy * s;
        if (p.y >= floorY) {
          if (this.settled.length < 58) this.settled.push({ x: p.x, y: floorY + (Math.random() * 2 - 1), r: p.r });
          this.parts.splice(i, 1); live--;
        }
      } else {
        p.y += p.vy * s;
        p.r += s * 5;
        p.x += Math.sin(this.phase + p.ph) * 8 * s;
        if (p.life > p.max) { this.parts.splice(i, 1); live--; }
      }
    }
    this.draw();
    if (this.age > 1.5 && !this.parts.length && this.profiles.indexOf('heat') < 0) {
      /* خلص: الراسب استقر ومفيش حركة — بنوقف اللوب ونسيب الرسمة زي ما هي */
      this.running = false;
      this.task = null;
      return false;
    }
    return true;
  };

  Field.prototype.draw = function () {
    var ctx = this.ctx, w = this.w, h = this.h;
    if (!ctx || !w) return;
    ctx.clearRect(0, 0, w, h);

    /* توهّج حراري بينبض — طبقة خفيفة تحت كل حاجة */
    if (this.profiles.indexOf('heat') >= 0) {
      var pulse = 0.55 + 0.45 * Math.sin(this.phase * 0.9);
      var cx = w * 0.5, cy = h * 0.88, rad = Math.max(w * 0.55, h * 0.62);
      var g = ctx.createRadialGradient(cx, cy, rad * 0.04, cx, cy, rad);
      g.addColorStop(0, 'rgba(226,194,104,' + (CFG.heatAlpha * pulse).toFixed(3) + ')');
      g.addColorStop(0.42, 'rgba(200,165,60,' + (CFG.heatAlpha * 0.5 * pulse).toFixed(3) + ')');
      g.addColorStop(1, 'rgba(200,165,60,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      /* بنذوّب التوهّج عند حواف اللوحة عشان مايبانش قصّة خط مستقيم */
      ctx.globalCompositeOperation = 'destination-in';
      var m = ctx.createLinearGradient(0, 0, 0, h);
      m.addColorStop(0, 'rgba(0,0,0,0)');
      m.addColorStop(0.22, 'rgba(0,0,0,1)');
      m.addColorStop(0.80, 'rgba(0,0,0,1)');
      m.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = m;
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'source-over';
    }

    /* راسب ثابت في القاع */
    if (this.settled.length) {
      ctx.fillStyle = 'rgba(255,255,255,.96)';
      ctx.strokeStyle = 'rgba(88,104,96,.62)';
      ctx.lineWidth = 0.85;
      for (var s0 = 0; s0 < this.settled.length; s0++) {
        var q = this.settled[s0];
        ctx.beginPath();
        ctx.arc(q.x, q.y, q.r, 0, 6.2832);
        ctx.fill();
        ctx.stroke();
      }
    }

    for (var i = 0; i < this.parts.length; i++) {
      var p = this.parts[i];
      if (p.k === 'gas') {
        var a = clamp(1 - p.life / p.max, 0, 1) * 0.85;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, 6.2832);
        ctx.fillStyle = 'rgba(255,255,255,' + (0.55 * a).toFixed(3) + ')';
        ctx.fill();
        ctx.lineWidth = 1;
        ctx.strokeStyle = 'rgba(29,107,82,' + (0.55 * a).toFixed(3) + ')';
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(p.x - p.r * 0.3, p.y - p.r * 0.35, p.r * 0.28, 0, 6.2832);
        ctx.fillStyle = 'rgba(255,255,255,' + (0.9 * a).toFixed(3) + ')';
        ctx.fill();
      } else if (p.k === 'p') {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, 6.2832);
        ctx.fillStyle = 'rgba(255,255,255,.97)';
        ctx.fill();
        ctx.lineWidth = 0.9;
        ctx.strokeStyle = 'rgba(88,104,96,.62)';
        ctx.stroke();
      } else {
        var sa = clamp(1 - p.life / p.max, 0, 1) * 0.5;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, 6.2832);
        ctx.fillStyle = 'rgba(108,124,116,' + (0.16 * sa).toFixed(3) + ')';
        ctx.fill();
      }
    }
  };

  /* ===================== ٩) كاميرا ثلاثية الأبعاد =====================
     كادر بعمق حقيقي: طبقة غبار ورا، أشعة ضوء في النص، الرسمة على المستوى
     الصفري، وطبقة غبار قدام. الكاميرا بتتحرك مع السكرول واللمس، وبتهتز
     لحظة الحدث، والوميض بيروح وييجي. كله transform/opacity بس. */
  function mk(tag, cls) {
    var e = document.createElement(tag);
    e.className = cls;
    return e;
  }

  function Camera(figEl, svg, mood) {
    var cam = mk('div', 'ms-cam');
    var inn = mk('div', 'ms-cam-in');
    var shk = mk('div', 'ms-cam-shake');
    var l0 = mk('div', 'ms-l ms-l0');
    var l1 = mk('div', 'ms-l ms-l1');
    var plane = mk('div', 'ms-plane');
    var l3 = mk('div', 'ms-l ms-l3');
    var dust = mk('div', 'ms-dust');
    var rays = mk('div', 'ms-rays');
    var dust2 = mk('div', 'ms-dust2');
    var gw = mk('div', 'ms-glow warm');
    var gc = mk('div', 'ms-glow cool');
    var vig = mk('div', 'ms-vig');
    var flash = mk('div', 'ms-flash');

    plane.__msPlane = 1;
    l0.appendChild(gw); l0.appendChild(gc); l0.appendChild(dust); l0.appendChild(vig);
    l1.appendChild(rays);
    l3.appendChild(dust2);
    figEl.insertBefore(cam, svg);
    cam.appendChild(inn); inn.appendChild(shk);
    shk.appendChild(l0); shk.appendChild(l1); shk.appendChild(plane);
    shk.appendChild(l3); shk.appendChild(flash);
    plane.appendChild(svg);

    this.fig = figEl;
    this.svg = svg;
    this.cam = cam; this.inn = inn; this.shk = shk;
    this.l0 = l0; this.l1 = l1; this.l3 = l3; this.plane = plane;
    this.flash = flash; this.warm = gw; this.cool = gc;
    this.tx = 0; this.ty = 0; this.p = 0;
    this.kx = 0; this.ky = 0;
    this.running = false;
    this.dirty = true;
    this.setMood(mood);
  }
  Camera.prototype.setMood = function (mood) {
    if (this.mood === mood) return;
    this.mood = mood;
    try {
      this.warm.classList.toggle('on', mood === 'warm');
      this.cool.classList.toggle('on', mood !== 'warm');
    } catch (e) {}
  };
  Camera.prototype.pulse = function (dx, dy) {
    this.kx = clamp((dx || 0) * 0.9, -1, 1);
    this.ky = clamp((dy || 0) * 0.9, -1, 1);
    this.dirty = true;
  };
  Camera.prototype.quake = function () {
    var s = this.shk;
    s.classList.remove('ms-quake');
    void s.offsetWidth;
    s.classList.add('ms-quake');
    setTimeout(function () { s.classList.remove('ms-quake'); }, 380);
  };
  Camera.prototype.flashNow = function () {
    var f = this.flash;
    f.classList.remove('on');
    void f.offsetWidth;
    f.classList.add('on');
    setTimeout(function () { f.classList.remove('on'); }, 340);
  };
  Camera.prototype.render = function () {
    var p = this.p, tx = this.tx + this.kx, ty = this.ty + this.ky;
    var rx = (-ty * 3.0 + p * 3.2).toFixed(2);
    var ry = (tx * 4.2).toFixed(2);
    var tz = (p * 26).toFixed(1);
    this.inn.style.transform = 'rotateX(' + rx + 'deg) rotateY(' + ry + 'deg) translate3d(0,' + (p * -5).toFixed(1) + 'px,' + tz + 'px)';
    this.l0.style.transform = 'translate3d(' + (tx * -11).toFixed(1) + 'px,' + (p * -13 + ty * -6).toFixed(1) + 'px,-70px) scale(1.22)';
    this.l1.style.transform = 'translate3d(' + (tx * -6).toFixed(1) + 'px,' + (p * -7 + ty * -3).toFixed(1) + 'px,-34px) scale(1.13)';
    this.l3.style.transform = 'translate3d(' + (tx * 14).toFixed(1) + 'px,' + (p * 11 + ty * 8).toFixed(1) + 'px,44px) scale(1.08)';
  };
  Camera.prototype.start = function () {
    if (this.running || REDUCED) return;
    this.running = true;
    var self = this;
    this.task = addTask(function (dt) {
      if (!self.running) return false;
      if (self.kx || self.ky) {
        self.kx *= 0.86; self.ky *= 0.86;
        if (Math.abs(self.kx) < 0.01) self.kx = 0;
        if (Math.abs(self.ky) < 0.01) self.ky = 0;
        self.render();
      } else if (self.dirty) {
        self.dirty = false;
        self.render();
      }
      return true;
    });
  };
  Camera.prototype.stop = function () {
    this.running = false;
    if (this.task) { dropTask(this.task); this.task = null; }
  };
  Camera.prototype.onScroll = function (p) {
    if (Math.abs(p - this.p) < 0.004) return;
    this.p = p;
    this.dirty = true;
  };
  Camera.prototype.onPoint = function (x, y, rect) {
    if (!rect || !rect.width) return;
    this.tx = clamp(((x - rect.left) / rect.width - 0.5) * 2, -1, 1);
    this.ty = clamp(((y - rect.top) / rect.height - 0.5) * 2, -1, 1);
    this.dirty = true;
  };
  Camera.prototype.resetPoint = function () { this.tx = 0; this.ty = 0; this.dirty = true; };

  /* ---------------------- ٩) متحكّم الرسمة ---------------------- */
  var figs = [];
  var io = null;

  function camOf(el) {
    var f = el && closest(el, '.fig');
    return f && f.__msFig ? f.__msFig.cam : null;
  }
  function quakeAt(el) {
    var c = camOf(el);
    if (c) { c.quake(); c.flashNow(); }
  }

  function FigureCtl(figEl) {
    this.fig = figEl;
    this.svg = figEl.querySelector('svg');
    this.groups = qsa('g.fstep', figEl);
    this.field = null;
    this.visible = false;
    this.drawnAll = false;
    this.par = 0;
    if (!this.svg) {
      /* صورة مش SVG: منلمسهاش قبل ما تتحمّل وتاخد مقاس */
      var im0 = figEl.querySelector('img');
      if (!im0) return;
      var bx = im0.getBoundingClientRect();
      if (!bx.width || !bx.height) return;
      figEl.classList.add('fig', 'ms-imgfig', 'ms-live');
      figEl.style.height = Math.round(bx.height) + 'px';
      try { this.cam = new Camera(figEl, im0, 'cool'); } catch (eImg) { this.cam = null; }
      this.img = im0;
      figs.push(this);
      return;
    }
    if (!REDUCED) prepSvg(this.svg);
    var profs = profilesOf(figEl);
    var vessel = vesselOf(this.svg);
    if (!vessel) {
      /* مفيش وعاء في الرسمة → مفيش فقاعات ولا راسب؛ يفضل التوهّج بس */
      var keep = [];
      for (var pi = 0; pi < profs.length; pi++) if (profs[pi] === 'heat') keep.push(profs[pi]);
      profs = keep;
    }
    /* الكاميرا والطبقات — بتتبني حتى في الوضع الساكن (جمال بدون حركة) */
    var mood = 'cool';
    for (var mi = 0; mi < profs.length; mi++) if (profs[mi] === 'heat') mood = 'warm';
    try { this.cam = new Camera(figEl, this.svg, mood); } catch (e0) { this.cam = null; }
    if (profs.length && !REDUCED && this.cam) {
      try { this.field = new Field(this.cam.plane, this.svg, profs, vessel); } catch (e) { this.field = null; }
    }
    figEl.classList.add('fig', 'ms-live');
    figs.push(this);
  }

  FigureCtl.prototype.onVisible = function (on) {
    this.visible = on;
    if (this.img && !REDUCED) {
      var im = this.img;
      if (on) {
        if (!this.imgDone) {
          this.imgDone = 1;
          im.classList.add('ms-img-in');
          setTimeout(function () { im.classList.remove('ms-img-in'); im.classList.add('ms-ken'); }, 980);
        } else im.classList.add('ms-ken');
      } else im.classList.remove('ms-ken');
    }
    if (on && !this.groups.length) this.drawAll();
    if (this.cam) { if (on) this.cam.start(); else this.cam.stop(); }
    if (!this.field) return;
    this.field.visible = on;
    if (on) this.field.start();
    else this.field.stop();
  };
  FigureCtl.prototype.drawAll = function () {
    if (this.drawnAll || !this.groups.length) return;
    this.drawnAll = true;
    for (var i = 0; i < this.groups.length; i++) {
      (function (g, i) { setTimeout(function () { drawGroup(g); }, i * 160); })(this.groups[i], i);
    }
  };
  FigureCtl.prototype.sync = function () { if (this.field) this.field.sync(); };
  FigureCtl.prototype.parallax = function () {
    if (REDUCED || !this.visible) return;
    var r = this.fig.getBoundingClientRect();
    var vh = window.innerHeight || 700;
    var p = clamp((vh * 0.5 - (r.top + r.height * 0.5)) / vh, -1, 1);
    if (Math.abs(p - this.par) < 0.004) return;
    this.par = p;
    this.fig.style.transform = 'translate3d(0,' + (p * CFG.parallax).toFixed(2) + 'px,0)';
    if (this.cam) this.cam.onScroll(p);
  };

  /* عدّاد بيلف قبل ما يستقر */
  function rollCounter() {
    var el = document.getElementById('counter');
    if (!el) return;
    var target = el.textContent;
    var hasNum = /[0-9٠-٩]/.test(target);
    if (REDUCED || !hasNum) {
      el.classList.remove('ms-roll');
      void el.offsetWidth;
      el.classList.add('ms-roll');
      return;
    }
    /* العدّاد بيفضل "—" لحد ما الرقم يستقر، مفيش أرقام عشوائية على الشاشة */
    var frames = 12, n = 0;
    el.classList.remove('ms-roll');
    void el.offsetWidth;
    el.classList.add('ms-roll');
    el.textContent = '—';
    var spin = function () {
      n++;
      if (n >= frames) { el.textContent = target; return; }
      requestAnimationFrame(spin);
    };
    requestAnimationFrame(spin);
  }

  /* ---------------------- ١٠) انتقال الأقسام ---------------------- */
  function decorateStage(stage) {
    if (!stage || stage.__msIn || stage.nodeType !== 1) return;
    stage.__msIn = 1;
    try {
      stage.classList.add('ms-stage-in');
      var kids = stage.children, n = Math.min(kids.length, 8);
      for (var i = 0; i < n; i++) {
        kids[i].style.setProperty('--ms-i', String(i));
        kids[i].classList.add('ms-rise');
      }
      var sheen = document.createElement('i');
      sheen.className = 'ms-sheen';
      stage.appendChild(sheen);
      setTimeout(function () { if (sheen.parentNode) sheen.parentNode.removeChild(sheen); }, 1200);
      var host = document.getElementById('stage');
      if (host) {
        host.classList.remove('ms-swap');
        void host.offsetWidth;
        host.classList.add('ms-swap');
        setTimeout(function () { host.classList.remove('ms-swap'); }, 340);
      }
      rollCounter();
    } catch (e) {}
  }

  function decorateHost(host) {
    if (!host || host.__msHost) return;
    host.__msHost = 1;
    var mo = new MutationObserver(function () {
      var first = host.firstElementChild;
      if (!first || first.__msIn) return;
      first.__msIn = 1;
      first.classList.add('ms-bloom');
      setTimeout(function () { first.classList.remove('ms-bloom'); }, 620);
    });
    mo.observe(host, { childList: true });
    host.__msMo = mo;
  }

  /* ---------------------- ١١) رد فعل اللمس ---------------------- */
  var PRESS_SEL = 'button,.opt,.jstep,.card,.chip,[role="button"],.fstep,.labbar button';
  var pressEl = null;

  function pressEnd() {
    if (!pressEl) return;
    var el = pressEl;
    pressEl = null;
    setTimeout(function () { if (el.classList) el.classList.remove('ms-press'); }, 40);
  }
  function bindPress() {
    document.addEventListener('pointerdown', function (e) {
      var el = closest(e.target, PRESS_SEL);
      if (!el) return;
      if (/^g$/i.test(el.tagName) && el.classList.contains('fstep')) {
        el.classList.remove('ms-tap');
        void el.getBoundingClientRect();
        el.classList.add('ms-tap');
        setTimeout(function () { el.classList.remove('ms-tap'); }, 420);
        return;
      }
      pressEl = el;
      el.classList.add('ms-press');
    }, true);
    document.addEventListener('pointerup', pressEnd, true);
    document.addEventListener('pointercancel', pressEnd, true);
    window.addEventListener('blur', pressEnd, false);
  }

  /* ---------------------- ١٢) صح / غلط ---------------------- */
  function flash(el, cls, ms) {
    if (!el || !el.classList) return;
    if (cls.indexOf('ms-ok') >= 0 || cls.indexOf('ms-no') >= 0) quakeAt(el);
    var parts = cls.split(' ');
    for (var i = 0; i < parts.length; i++) el.classList.remove(parts[i]);
    void el.getBoundingClientRect();
    for (var j = 0; j < parts.length; j++) el.classList.add(parts[j]);
    setTimeout(function () {
      for (var k = 0; k < parts.length; k++) el.classList.remove(parts[k]);
    }, ms || 760);
  }

  function onAttr(el) {
    if (!el || el.nodeType !== 1) return;
    if (/^g$/i.test(el.tagName) && el.classList.contains('fstep')) {
      if (el.classList.contains('on')) onStepVisible(el);
      return;
    }
    if (matches(el, '.opt')) {
      var st = el.getAttribute('data-state');
      if (st === 'correct' && el.__msSt !== 'correct') { el.__msSt = 'correct'; flash(el, 'ms-ok ms-ring', 780); }
      else if (st === 'wrong' && el.__msSt !== 'wrong') { el.__msSt = 'wrong'; flash(el, 'ms-no', 520); }
    } else if (matches(el, '.fb') && el.classList.contains('show')) {
      if (el.__msShown !== 1) { el.__msShown = 1; flash(el, 'ms-bloom', 560); }
    } else if (matches(el, '.jstep') && el.classList.contains('on')) {
      flash(el, 'ms-ok', 520);
    } else if (matches(el, '.gate') && el.classList.contains('ok')) {
      flash(el, 'ms-bloom', 560);
    }
  }

  function bindAttr() {
    var mo = new MutationObserver(function (recs) {
      for (var i = 0; i < recs.length; i++) {
        var r = recs[i];
        if (r.type === 'attributes') onAttr(r.target);
      }
    });
    var stage = document.getElementById('stage');
    if (stage) {
      mo.observe(stage, { subtree: true, attributes: true, attributeFilter: ['class', 'data-state'] });
      stage.__msAttrMo = mo;
    }
  }

  /* ---------------------- ١٣) رسم الخطوات مع المشغّل ---------------------- */
  function onStepVisible(g) {
    if (!g || g.__msDrawn) return;
    var svg = closest(g, 'svg');
    if (!svg) return;
    setTimeout(function () {
      if (!g.classList.contains('on')) return;
      drawGroup(g);
      var c = camOf(g);
      if (c) c.pulse(0.18, -0.12);
    }, CFG.stepLeadMs);
  }

  /* ---------------------- ١٤) السكان والتهيئة ---------------------- */
  var REDUCED = false;
  var mq = null;
  var touched = [];          /* عناصر اتغيّرت عشان نرجّعها في destroy */
  var scrollBound = false, scrollQueued = false;
  var stageMo = null;

  function applyParallax() {
    scrollQueued = false;
    if (REDUCED) return;
    for (var i = 0; i < figs.length; i++) {
      try { figs[i].parallax(); } catch (e) {}
    }
  }
  function onScroll() {
    if (scrollQueued) return;
    scrollQueued = true;
    requestAnimationFrame(applyParallax);
  }

  function prune() {
    for (var i = figs.length - 1; i >= 0; i--) {
      if (!figs[i].fig || !document.documentElement.contains(figs[i].fig)) {
        if (figs[i].field) {
          figs[i].field.stop();
          figs[i].field.reset();
          var fi = fields.indexOf(figs[i].field);
          if (fi >= 0) fields.splice(fi, 1);
        }
        figs.splice(i, 1);
      }
    }
  }

  function scan() {
    if (REDUCED) { decorateStatic(); return; }
    prune();
    var list = figCandidates(document);
    for (var i = 0; i < list.length; i++) {
      var f = list[i];
      if (f.__msFig) continue;
      try {
        var ctl = new FigureCtl(f);
        if (ctl && (ctl.svg || ctl.img)) { f.__msFig = ctl; if (io) io.observe(f); }
      } catch (e) {}
    }
    var stage = document.getElementById('focus-body') || document.getElementById('stage');
    if (stage && stage.firstElementChild) decorateStage(stage.firstElementChild);
    var hosts = hostCandidates(document);
    for (var h = 0; h < hosts.length; h++) {
      decorateHost(hosts[h]);
      hosts[h].__msHost = 1;
      try { hosts[h].classList.add('ms-hostin'); } catch (e2) {}
      if (io) io.observe(hosts[h]);
    }
    var steps = qsa('g.fstep.on');
    for (var k = 0; k < steps.length; k++) onStepVisible(steps[k]);
    bindDeclared();
  }

  /* أي عنصر عليه data-motion="gas,precip,smoke,heat" بياخد طبقة جزيئات،
     و data-motion-region="x0,y0,x1,y1" (كسور من ٠ لـ١) بيحدد مكان الإطلاق. */
  function bindDeclared() {
    var list = qsa('[data-motion]');
    for (var i = 0; i < list.length; i++) {
      var el = list[i];
      if (el.__msField) continue;
      var raw = (el.getAttribute('data-motion') || '').split(/[,\s]+/);
      var profs = [];
      for (var j = 0; j < raw.length; j++) {
        var k = raw[j];
        if (k === 'gas' || k === 'precip' || k === 'smoke' || k === 'heat') profs.push(k);
      }
      if (!profs.length) continue;
      var region = null;
      var rr = el.getAttribute('data-motion-region');
      if (rr) {
        var p = rr.split(',').map(parseFloat);
        if (p.length === 4 && p.every(function (v) { return isFinite(v); })) {
          region = { x0: p[0], y0: p[1], x1: p[2], y1: p[3] };
        }
      }
      try {
        var svg = el.querySelector('svg');
        var f = new Field(el, svg || el, profs, region);
        el.__msField = f;
        var wrap = { onVisible: function (on) { this.field.visible = on; if (on) this.field.start(); else this.field.stop(); }, field: f };
        if (io) {
          var target = el;
          target.__msCtl = wrap;
          io.observe(target);
        }
      } catch (e) {}
    }
  }

  var scanQueued = 0;
  function queueScan() {
    if (scanQueued) return;
    scanQueued = 1;
    setTimeout(function () { scanQueued = 0; try { scan(); } catch (e) {} }, 120);
  }
  var WATCH_IN = '.fig,.fig-wrap,figure,#labhost,#widgethost,section,[data-science-lab],[data-science-widget]';
  function bindStageMo() {
    var stage = document.getElementById('focus-body') || document.getElementById('stage');
    if (!stage || stage.__msStageMo) return;
    stage.__msStageMo = new MutationObserver(function (recs) {
      for (var i = 0; i < recs.length; i++) {
        var r = recs[i];
        if (r.target === stage) { queueScan(); return; }
        var nodes = r.addedNodes;
        for (var j = 0; j < nodes.length; j++) {
          var n = nodes[j];
          if (n.nodeType === 1 && (matches(n, WATCH_IN) || n.querySelector(WATCH_IN))) { queueScan(); return; }
        }
      }
    });
    stage.__msStageMo.observe(stage, { childList: true, subtree: true });
  }

  /* الوضع الساكن: نفس الكادر والطبقات، من غير أي حركة */
  function decorateStatic() {
    var list = figCandidates(document);
    for (var i = 0; i < list.length; i++) {
      if (list[i].__msFig) continue;
      try { var c0 = new FigureCtl(list[i]); if (c0 && (c0.svg || c0.img)) list[i].__msFig = c0; } catch (e) {}
    }
  }

  /* ميل الكاميرا مع اللمس/الماوس */
  var tiltBound = false;
  function bindTilt() {
    if (tiltBound) return;
    tiltBound = true;
    var queued = false, lastEv = null;
    var apply = function () {
      queued = false;
      if (!lastEv) return;
      var f = closest(lastEv.target, '.fig');
      if (!f || !f.__msFig || !f.__msFig.cam) return;
      var r = f.getBoundingClientRect();
      f.__msFig.cam.onPoint(lastEv.clientX, lastEv.clientY, r);
    };
    document.addEventListener('pointermove', function (e) {
      lastEv = e;
      if (queued) return;
      queued = true;
      requestAnimationFrame(apply);
    }, { passive: true });
    document.addEventListener('pointerleave', function () {
      for (var i = 0; i < figs.length; i++) if (figs[i].cam) figs[i].cam.resetPoint();
    }, true);
  }

  function init(opts) {
    if (NS.motion.__ready) { try { scan(); } catch (e) {} return NS.motion; }
    opts = opts || {};
    for (var k in opts) { if (opts.hasOwnProperty(k) && k in CFG) CFG[k] = opts[k]; }
    try {
      mq = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : null;
      REDUCED = opts.reduced != null ? !!opts.reduced : !!(mq && mq.matches);
      styleOnce();
      NS.motion.__ready = 1;
      NS.motion.reduced = REDUCED;
      if (REDUCED) {
        decorateStatic();
        bindStageMo();
        return NS.motion;
      }

      if ('IntersectionObserver' in window) {
        io = new IntersectionObserver(function (ents) {
          for (var i = 0; i < ents.length; i++) {
            var t = ents[i].target;
            var ctl = t.__msFig || t.__msCtl;
            if (ctl) ctl.onVisible(ents[i].isIntersecting);
          }
        }, { rootMargin: '90px 0px', threshold: 0.01 });
      } else {
        io = { observe: function () {} };
      }

      scan();
      bindStageMo();
      bindAttr();
      bindPress();
      bindTilt();

      if (!scrollBound) {
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', function () {
          for (var i = 0; i < figs.length; i++) figs[i].sync();
          onScroll();
        }, { passive: true });
        scrollBound = true;
      }

      if (mq && mq.addEventListener) {
        mq.addEventListener('change', function (ev) {
          if (ev.matches) { REDUCED = true; destroy(); NS.motion.reduced = true; }
          else if (REDUCED) { REDUCED = false; NS.motion.reduced = false; NS.motion.__ready = 0; init({ reduced: false }); }
        });
      }
    } catch (e) {
      /* لو أي حاجة وقعت، الصفحة تفضل شغالة عادي — الحركة بس اللي بتقف */
      try { console.warn('[motion-science] اتقفلت:', e); } catch (e2) {}
    }
    return NS.motion;
  }

  function destroy() {
    for (var i = 0; i < fields.length; i++) {
      try { fields[i].stop(); if (fields[i].layer && fields[i].layer.parentNode) fields[i].layer.parentNode.removeChild(fields[i].layer); } catch (e) {}
    }
    fields.length = 0;
    live = 0;
    for (var j = 0; j < figs.length; j++) {
      try {
        var f = figs[j];
        if (f.cam && f.cam.cam && f.cam.cam.parentNode) {
          f.cam.cam.parentNode.insertBefore(f.svg, f.cam.cam);
          f.cam.cam.parentNode.removeChild(f.cam.cam);
        }
        f.fig.style.transform = '';
        f.fig.classList.remove('ms-live');
      } catch (e2) {}
    }
    figs.length = 0;
    for (var t = 0; t < touched.length; t++) {
      var it = touched[t];
      try {
        it.el.style.strokeDasharray = '';
        it.el.style.strokeDashoffset = '';
        it.el.style.fillOpacity = '';
        it.el.style.opacity = '';
        it.el.style.transform = '';
      } catch (e3) {}
    }
    touched.length = 0;
    tasks.length = 0;
    try {
      var marks = qsa('.ms-rise,.ms-stage-in,.ms-press,.ms-ok,.ms-no,.ms-tap,.ms-bloom,.ms-ring');
      for (var m = 0; m < marks.length; m++) {
        marks[m].classList.remove('ms-rise', 'ms-stage-in', 'ms-press', 'ms-ok', 'ms-no', 'ms-tap', 'ms-bloom', 'ms-ring');
        marks[m].__msIn = 0;
        marks[m].style.removeProperty('--ms-i');
      }
      var st = document.getElementById('stage');
      if (st && st.__msStageMo) { st.__msStageMo.disconnect(); st.__msStageMo = null; }
      var figsAll = qsa('.fig');
      for (var q = 0; q < figsAll.length; q++) figsAll[q].__msFig = null;
    } catch (e4) {}
    if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
  }

  /* ---------------------- ١٥) الواجهة ---------------------- */
  NS.motion = {
    version: '1.0.0',
    init: init,
    destroy: destroy,
    scan: function () { try { scan(); } catch (e) {} },
    reduced: false,
    config: CFG,
    profilesOf: profilesOf,
    vesselOf: vesselOf,
    addField: function (el, profs) {
      if (REDUCED || !el) return null;
      try {
        var svg = el.tagName.toLowerCase() === 'svg' ? el : el.querySelector('svg');
        return new Field(el, svg || el, profs || ['gas']);
      } catch (e) { return null; }
    },
    stats: function () {
      var imgs = 0, svgs = 0, i, hs = qsa(HOST_SEL).length;
      for (i = 0; i < figs.length; i++) { if (figs[i].img) imgs++; else if (figs[i].svg) svgs++; }
      return { figures: figs.length + hs, contentFigures: figs.length, imgFigures: imgs, svgFigures: svgs, hosts: hs, fields: fields.length, particles: live, tasks: tasks.length, reduced: REDUCED };
    }
  };

  /* بيهيّئ نفسه لوحده — الصفحة مش محتاجة تعمل حاجة */
  function boot() {
    if (document.documentElement.getAttribute('data-ms') === 'off') return;
    init();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  /* أي رسمة جديدة بتتحمّل بعدين (معمل/ودجت/درس) بتترصد كمان */
  if (window.MutationObserver) {
    var lateMo = new MutationObserver(function () {
      if (NS.motion.__ready && !REDUCED) {
        if (!lateMo.__q) {
          lateMo.__q = 1;
          requestAnimationFrame(function () { lateMo.__q = 0; try { scan(); } catch (e) {} });
        }
      }
    });
    try { lateMo.observe(document.body, { childList: true, subtree: true }); } catch (e) {}
  }
})();
