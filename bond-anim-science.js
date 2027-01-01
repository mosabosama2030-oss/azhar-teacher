/* =====================================================================
   bond-anim-science.js — التكافؤ والأيونات والروابط (الطبقة ٢)
   وحدة «التفاعلات الكيميائية وأثرها البيئي» — الصف الثالث الإعدادي الأزهري
   ملف مستقل تمامًا: صفر مكتبات، صفر طلبات شبكة، ومش بيلمس أي ملف محرك.

   الاستخدام:
     <script src="bond-anim-science.js"></script>
     <div data-science-anim="bond"></div>
   أو:  AzharBondAnim.mount(el)   /   AzharScience.anims['bond'].mount(el)

   المصادر (كل رقم هنا له مرجعه):
   - كتاب العلوم «اكتشف وتعلم» — الصف الثالث الإعدادي — الترم الأول ٢٠٢٦/٢٠٢٧
     (وزارة التربية والتعليم): ص٦ شكل (١٢) متسلسلة النشاط، ص٩ «تراكم معرفي:
     يتكون المركب الأيوني من أيون موجب (كاتيون) وأيون سالب (أنيون)»، ص٤–٥، ص٨، ص١٠.
   - توزيع الإلكترونات على المستويات K,L,M,N لكل عنصر (٢، ٨، ٨، …) وتكافؤه:
     مطابق لجدول lab-chem-language.js في نفس التطبيق (المبني من الكتاب + PubChem).
   - التكافؤ مش محفوظ في جدول: بيتحسب من المدار الأخير بالدالة valOf() أسفل الملف.
   ===================================================================== */
(function () {
  'use strict';

  var NS = (window.AzharScience = window.AzharScience || { labs: {}, widgets: {}, anims: {} });
  if (!NS.anims) NS.anims = {};
  if (!NS.labs) NS.labs = {};
  var API = (window.AzharBondAnim = window.AzharBondAnim || {});

  var ID = 'bond';
  var TAU = Math.PI * 2;
  var FONT = '"Segoe UI",Tahoma,"Cairo","Noto Naskh Arabic",sans-serif';

  /* ---------------------------- بيانات العناصر ----------------------------
     shells: عدد إلكترونات كل مستوى من الداخل للخارج (K, L, M, N).
     how: 'give' = بيدي إلكترونات، 'take' = بياخد، 'share' = بيشارك.
     chg: شحنة الأيون بعد ما يدي/ياخد (موجب أو سالب)، و null لو مش بيكوّن أيون بسيط.
     مفيش أي حقل «تكافؤ» هنا: التكافؤ بيتحسب من المدار الأخير.               */
  var ELEMENTS = [
    { sym: 'H',  ar: 'هيدروجين', shells: [1],           how: 'share', chg: 0,   page: 'ص٥' },
    { sym: 'Li', ar: 'ليثيوم',   shells: [2, 1],        how: 'give',  chg: 1,   page: 'ص٦' },
    { sym: 'C',  ar: 'كربون',    shells: [2, 4],        how: 'share', chg: 0,   page: 'ص١٨' },
    { sym: 'O',  ar: 'أكسجين',   shells: [2, 6],        how: 'take',  chg: -2,  page: 'ص٤' },
    { sym: 'Na', ar: 'صوديوم',   shells: [2, 8, 1],     how: 'give',  chg: 1,   page: 'ص٦' },
    { sym: 'Mg', ar: 'ماغنسيوم', shells: [2, 8, 2],     how: 'give',  chg: 2,   page: 'ص٤' },
    { sym: 'Al', ar: 'ألومنيوم', shells: [2, 8, 3],     how: 'give',  chg: 3,   page: 'ص٦' },
    { sym: 'S',  ar: 'كبريت',    shells: [2, 8, 6],     how: 'take',  chg: -2,  page: 'ص٢١' },
    { sym: 'Cl', ar: 'كلور',     shells: [2, 8, 7],     how: 'take',  chg: -1,  page: 'ص٥' },
    { sym: 'K',  ar: 'بوتاسيوم', shells: [2, 8, 8, 1],  how: 'give',  chg: 1,   page: 'ص٦' },
    { sym: 'Ca', ar: 'كالسيوم',  shells: [2, 8, 8, 2],  how: 'give',  chg: 2,   page: 'ص٥' },
    { sym: 'Zn', ar: 'خارصين',   shells: [2, 8, 18, 2], how: 'give',  chg: 2,   page: 'ص٨' }
  ];

  function bySym(s) {
    for (var i = 0; i < ELEMENTS.length; i++) if (ELEMENTS[i].sym === s) return ELEMENTS[i];
    return ELEMENTS[4];
  }
  function outerOf(e) { return e.shells[e.shells.length - 1]; }
  /* التكافؤ من المدار الأخير: أقل من ٤ ← عدده، أكتر من ٤ ← ٨ ناقص عدده */
  function valOf(e) { if (typeof e === 'string') e = bySym(e); var o = outerOf(e); return o <= 4 ? o : 8 - o; }
  function letterOf(i) { return ['K', 'L', 'M', 'N'][i] || 'X'; }

  /* ------------------------------- أدوات -------------------------------- */
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function lerp(a, b, k) { return a + (b - a) * k; }
  function ease(k) { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); }
  function easeOut(k) { k = clamp(k, 0, 1); return 1 - Math.pow(1 - k, 3); }
  function AR_DIGITS() { return '٠١٢٣٤٥٦٧٨٩'; }
  function ar(n) {
    var s = String(n), d = AR_DIGITS(), o = '', i;
    for (i = 0; i < s.length; i++) o += (s.charAt(i) >= '0' && s.charAt(i) <= '9') ? d.charAt(+s.charAt(i)) : s.charAt(i);
    return o;
  }
  function h(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }
  /* رمز لاتيني معزول: اتجاهه ltr ومش بيتأثر باتجاه السطر العربي */
  function lat(tag, cls, txt) {
    var e = h(tag, (cls ? cls + ' ' : '') + 'an-bond-lat', txt);
    e.setAttribute('dir', 'ltr');
    return e;
  }

  /* -------------------------------- الأنماط ------------------------------ */
  var CSS = [
    '.an-bond{--em:#0c3a2d;--em2:#15523f;--em3:#1d6b52;--gold:#c8a53c;--gold2:#efdca6;',
    '--cream:#f7f4ec;--paper:#fff;--ink:#12211b;--muted:#6c7c74;--line:#e6e1d3;--ok:#2f7d5d;--bad:#b4452f;',
    'font-family:' + FONT + ';direction:rtl;text-align:right;color:var(--ink);background:var(--paper);',
    'border:1px solid var(--line);border-radius:22px;padding:16px;max-width:760px;margin:0 auto;',
    'box-shadow:0 2px 10px rgba(12,58,45,.06);}',
    '.an-bond,.an-bond *{box-sizing:border-box;}',
    '.an-bond-lat{direction:ltr;unicode-bidi:isolate;display:inline-block;}',
    '.an-bond-head{display:flex;align-items:center;gap:10px;margin:0 0 12px;}',
    '.an-bond-logo{width:40px;height:40px;border-radius:12px;background:linear-gradient(160deg,var(--em),#0a2f25);',
    'display:flex;align-items:center;justify-content:center;color:var(--gold2);font-weight:800;font-size:13px;flex:0 0 auto;}',
    '.an-bond-title{font-size:18px;font-weight:800;color:var(--em);line-height:1.25;}',
    '.an-bond-sub{font-size:11.5px;color:var(--muted);margin-top:2px;}',
    '.an-bond-steps{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:6px;margin:0 0 12px;}',
    '.an-bond-step{border:1px solid var(--line);background:var(--cream);color:var(--em3);border-radius:999px;',
    'padding:7px 12px;font-size:12px;font-weight:700;font-family:inherit;cursor:pointer;transition:.15s;}',
    '.an-bond-step.on{background:var(--em);border-color:var(--em);color:#fff;}',
    '.an-bond-step:active{transform:scale(.97);}',
    '.an-bond-stage{position:relative;border-radius:16px;overflow:hidden;background:linear-gradient(180deg,#0b2f25,#0c3a2d);',
    'height:320px;}',
    '.an-bond-stage canvas,.an-bond-canvas{display:block;width:100%;height:100%;touch-action:manipulation;}',
    '.an-bond-cap{position:absolute;right:10px;left:10px;bottom:8px;font-size:12.5px;line-height:1.6;color:#eaf7f1;',
    'text-align:center;text-shadow:0 1px 4px rgba(0,0,0,.7);padding:0 4px;pointer-events:none;}',
    '.an-bond-tip{position:absolute;max-width:200px;background:rgba(255,255,255,.97);color:var(--ink);border-radius:12px;',
    'padding:8px 10px;font-size:12px;line-height:1.6;box-shadow:0 6px 18px rgba(0,0,0,.28);opacity:0;',
    'transform:translateY(4px);transition:.16s;pointer-events:none;z-index:3;}',
    '.an-bond-tip.on{opacity:1;transform:translateY(0);}',
    '.an-bond-bar{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0 0;}',
    '.an-bond-btn{border:1px solid var(--line);background:var(--cream);color:var(--em);border-radius:12px;padding:9px 14px;',
    'font-size:13px;font-weight:700;font-family:inherit;cursor:pointer;}',
    '.an-bond-btn.solid{background:var(--em);border-color:var(--em);color:#fff;}',
    '.an-bond-btn:active{transform:scale(.98);}',
    '.an-bond-chips{display:flex;gap:6px;flex-wrap:wrap;margin:12px 0 0;}',
    '.an-bond-chip{display:flex;align-items:center;gap:5px;border:1px solid var(--line);background:var(--cream);',
    'border-radius:12px;padding:6px 9px;font-family:inherit;font-size:12px;color:var(--em3);cursor:pointer;}',
    '.an-bond-chip .an-bond-sym{font-weight:800;color:var(--em);font-size:13px;}',
    '.an-bond-chip.on{background:#fdf8e9;border-color:var(--gold2);box-shadow:0 0 0 2px rgba(200,165,60,.18) inset;}',
    '.an-bond-info{margin:12px 0 0;background:var(--cream);border:1px solid var(--line);border-radius:14px;padding:10px 12px;',
    'font-size:13px;line-height:1.85;}',
    '.an-bond-info b{color:var(--em3);}',
    '.an-bond-shells{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0 0;}',
    '.an-bond-shell{background:#fff;border:1px solid var(--line);border-radius:9px;padding:3px 8px;font-size:12px;color:var(--em3);}',
    '.an-bond-shell.outer{background:#fdf8e9;border-color:var(--gold2);color:#7a5f10;font-weight:700;}',
    '.an-bond-note{font-size:11px;color:var(--muted);margin:10px 0 0;line-height:1.7;}',
    '.an-bond-overlay{position:absolute;inset:0;padding:0;border:0;border-radius:0;background:transparent;box-shadow:none;',
    'max-width:none;display:flex;flex-direction:column;justify-content:flex-end;}',
    '.an-bond-overlay .an-bond-head,.an-bond-overlay .an-bond-steps,.an-bond-overlay .an-bond-chips,',
    '.an-bond-overlay .an-bond-bar,.an-bond-overlay .an-bond-info,.an-bond-overlay .an-bond-note{display:none;}',
    '.an-bond-overlay .an-bond-stage{flex:1 1 auto;height:auto;background:transparent;border-radius:0;}',
    '.an-bond-overlay .an-bond-cap{background:rgba(9,34,27,.72);border-radius:10px;right:8px;left:8px;bottom:6px;}',
    '.an-bond-stage.an-bond-tight .an-bond-cap{font-size:11px;line-height:1.5;bottom:5px;right:6px;left:6px;}',
    '.an-bond.an-bond-fs{position:absolute;inset:0;max-width:none;margin:0;border-radius:0;overflow:hidden;',
    'display:flex;flex-direction:column;height:100%;min-height:0;padding:0;gap:0;box-sizing:border-box;}',
    '.an-bond.an-bond-fs>*{flex:0 0 auto;min-height:0;min-width:0;}',
    '.an-bond.an-bond-fs .an-bond-head{padding:8px 10px 0;}',
    '.an-bond.an-bond-fs .an-bond-steps{padding:0 10px;}',
    '.an-bond.an-bond-fs .an-bond-chips{padding:0 10px;}',
    '.an-bond.an-bond-fs .an-bond-bar{padding:0 10px;}',
    '.an-bond.an-bond-fs .an-bond-info{padding:6px 10px 8px;}',
    '.an-bond.an-bond-fs .an-bond-stage{flex:1 1 auto;min-height:0;position:relative;}',
    '.an-bond.an-bond-fs:not(.an-bond-overlay) .an-bond-cap{display:none;}',
    '.an-bond-fscap{display:none;}',
    '.an-bond.an-bond-fs .an-bond-fscap{display:block;font-weight:700;color:var(--em3);margin:0 0 6px;line-height:1.7;}',
    '.an-bond.an-bond-fs .an-bond-infobody{display:none;}',
    '.an-bond.an-bond-compact .an-bond-sub{display:none;}',
    '.an-bond.an-bond-compact .an-bond-head{margin:0 0 6px;}',
    '.an-bond.an-bond-compact .an-bond-logo{width:30px;height:30px;font-size:11px;border-radius:9px;}',
    '.an-bond.an-bond-compact .an-bond-title{font-size:14px;}',
    '.an-bond.an-bond-compact .an-bond-steps{display:flex;flex-wrap:nowrap;overflow-x:auto;gap:4px;margin:0 0 6px;',
    'scrollbar-width:none;-webkit-overflow-scrolling:touch;}',
    '.an-bond.an-bond-compact .an-bond-steps::-webkit-scrollbar{display:none;}',
    '.an-bond.an-bond-compact .an-bond-step{flex:0 0 auto;white-space:nowrap;}',
    '.an-bond.an-bond-compact .an-bond-step{padding:4px 8px;font-size:10.5px;}',
    '.an-bond.an-bond-compact .an-bond-chips{flex-wrap:nowrap;overflow-x:auto;gap:4px;margin:6px 0 0;',
    'scrollbar-width:none;-webkit-overflow-scrolling:touch;}',
    '.an-bond.an-bond-compact .an-bond-chips::-webkit-scrollbar{display:none;}',
    '.an-bond.an-bond-compact .an-bond-chip{flex:0 0 auto;white-space:nowrap;}',
    '.an-bond.an-bond-compact .an-bond-chip{padding:3px 6px;font-size:10.5px;border-radius:9px;}',
    '.an-bond.an-bond-compact .an-bond-chip .an-bond-sym{font-size:11px;}',
    '.an-bond.an-bond-compact .an-bond-bar{gap:6px;margin:6px 0 0;}',
    '.an-bond.an-bond-compact .an-bond-btn{padding:5px 9px;font-size:11.5px;border-radius:9px;}',
    '.an-bond.an-bond-compact .an-bond-info{margin:6px 0 0;padding:7px 9px;font-size:11.5px;line-height:1.6;}',
    '.an-bond.an-bond-compact .an-bond-note{display:none;}',
    '@media (max-width:430px){.an-bond{padding:12px;border-radius:18px;}.an-bond-stage{height:300px;}',
    '.an-bond-title{font-size:16px;}.an-bond-cap{font-size:11.5px;}}',
    '@media (prefers-reduced-motion:reduce){.an-bond *{transition:none!important;animation:none!important;}}'
  ].join('');

  function injectCSS() {
    if (document.getElementById('an-bond-css')) return;
    var s = document.createElement('style');
    s.id = 'an-bond-css';
    s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }

  /* ------------------------------ ألوان الرسم ---------------------------- */
  var COL = {
    gold: '#c8a53c', gold2: '#efdca6', goldLine: 'rgba(200,165,60,.55)',
    teal: '#8fd8c0', tealLine: 'rgba(143,216,192,.55)',
    e: '#ffd166', eHi: '#fff8e2',
    pos: '#ffc46b', neg: '#7fd8b8',
    ring: 'rgba(239,220,166,.30)'
  };

  var gradCache = {};
  function nucleusGrad(ctx, rn) {
    var k = Math.max(4, Math.round(rn * 2) / 2), key = 'n' + k;
    if (gradCache[key]) return gradCache[key];
    var g = ctx.createRadialGradient(-k * 0.28, -k * 0.32, k * 0.1, 0, 0, k);
    g.addColorStop(0, '#fff6dc');
    g.addColorStop(0.42, '#e8cb80');
    g.addColorStop(1, '#a8811f');
    gradCache[key] = g;
    return g;
  }
  function bgGrad(ctx, W, H) {
    var key = 'bg' + Math.round(W) + 'x' + Math.round(H);
    if (gradCache[key]) return gradCache[key];
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#0b2f25');
    g.addColorStop(0.62, '#0c3a2d');
    g.addColorStop(1, '#07211a');
    gradCache[key] = g;
    return g;
  }
  function vignette(ctx, W, H) {
    var key = 'vg' + Math.round(W) + 'x' + Math.round(H);
    var g = gradCache[key];
    if (!g) {
      g = ctx.createRadialGradient(W * 0.5, H * 0.42, Math.min(W, H) * 0.32, W * 0.5, H * 0.42, Math.max(W, H) * 0.78);
      g.addColorStop(0, 'rgba(0,0,0,0)');
      g.addColorStop(1, 'rgba(0,0,0,.34)');
      gradCache[key] = g;
    }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }

  function txt(ctx, s, x, y, size, color, weight, align) {
    ctx.font = (weight || 700) + ' ' + size + 'px ' + FONT;
    ctx.fillStyle = color;
    ctx.textAlign = align || 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(s, x, y);
  }
  function latTxt(ctx, s, x, y, size, color, weight, align) {
    ctx.font = (weight || 800) + ' ' + size + 'px "Segoe UI",Tahoma,sans-serif';
    ctx.fillStyle = color;
    ctx.textAlign = align || 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(s, x, y);
  }
  function rrect(ctx, x, y, w, hh, r) {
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
  /* كبسولة نص عائمة: ترجع عرضها */
  function pill(ctx, s, x, y, size, bg, fg, align) {
    ctx.font = '800 ' + size + 'px ' + FONT;
    var w = ctx.measureText(s).width + size * 1.3;
    var hh = size * 2.0;
    var px = align === 'left' ? x : x - w;
    rrect(ctx, px, y - hh / 2, w, hh, hh / 2);
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.fillStyle = fg;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(s, px + w / 2, y + 0.5);
    return w;
  }

  function drawElectron(ctx, x, y, r, glow) {
    if (glow > 0) {
      ctx.beginPath();
      ctx.arc(x, y, r * (1.65 + 0.45 * glow), 0, TAU);
      ctx.fillStyle = 'rgba(255,209,102,' + (0.08 + 0.12 * glow) + ')';
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fillStyle = COL.e;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x - r * 0.28, y - r * 0.3, r * 0.42, 0, TAU);
    ctx.fillStyle = COL.eHi;
    ctx.fill();
  }

  /* ذرة كاملة: نواة + مستويات + إلكترونات
     o = {cx,cy,r,shells,rings,sym,rotate,outerGlow,scale,skip:[[i,j],..],charge}
     skip: إلكترونات مش مرسومة (بيسيب مكانها للإلكترون المسافر أو المشترك) */
  function drawAtom(ctx, o) {
    var shells = o.shells, rings = o.rings || shells.length, r = o.r;
    var rn = Math.max(9, r * 0.30);
    var ent = o.ent == null ? 1 : clamp(o.ent, 0, 1);
    var shrink = o.shrink || 0;
    var i, j, k, ri, n, a, ex, ey;
    ctx.save();
    ctx.translate(o.cx, o.cy);
    if (o.scale && o.scale !== 1) ctx.scale(o.scale, o.scale);

    /* هالة خفيفة حوالين الذرة */
    var halo = ctx.createRadialGradient(0, 0, rn, 0, 0, r * 1.02);
    halo.addColorStop(0, 'rgba(239,220,166,.10)');
    halo.addColorStop(1, 'rgba(239,220,166,0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.02, 0, TAU);
    ctx.fill();

    /* المستويات */
    for (i = 0; i < rings; i++) {
      ri = (rn + (r - rn) * (i + 1) / rings) * (1 - shrink * (i === rings - 1 ? 1 : 0.25));
      ctx.beginPath();
      ctx.arc(0, 0, ri, -Math.PI / 2, -Math.PI / 2 + TAU * ent);
      ctx.strokeStyle = (i === rings - 1 && o.outerGlow > 0) ? 'rgba(239,220,166,' + (0.30 + 0.55 * o.outerGlow) + ')' : COL.ring;
      ctx.lineWidth = (i === rings - 1 && o.outerGlow > 0) ? 1.8 + 1.6 * o.outerGlow : 1.1;
      ctx.stroke();
      if (o.ringLetters) {
        latTxt(ctx, letterOf(i), -ri * 0.72, -ri * 0.72, Math.max(7, r * 0.13), 'rgba(239,220,166,.55)', 700, 'center');
      }
    }

    /* إلكترونات كل مستوى */
    var eAlpha = clamp((ent - 0.30) / 0.55, 0, 1);
    ctx.globalAlpha = eAlpha;
    for (i = 0; i < shells.length; i++) {
      ri = (rn + (r - rn) * (i + 1) / rings) * (1 - shrink * (i === shells.length - 1 ? 1 : 0.25));
      n = shells[i];
      for (j = 0; j < n; j++) {
        if (o.skip && skipHas(o.skip, i, j)) continue;
        a = -Math.PI / 2 + (o.rotate || 0) * (1 - i * 0.18) + j * TAU / n;
        ex = Math.cos(a) * ri;
        ey = Math.sin(a) * ri;
        var big = (i === shells.length - 1);
        var er = Math.max(2.2, r * (big ? 0.052 : 0.042));
        if (o.outerGlow > 0 && big) drawElectron(ctx, ex, ey, er * (1 + 0.18 * o.outerGlow), o.outerGlow);
        else drawElectron(ctx, ex, ey, er, 0);
      }
    }

    ctx.globalAlpha = 1;
    /* النواة */
    ctx.beginPath();
    ctx.arc(0, 0, rn * (0.5 + 0.5 * ent), 0, TAU);
    ctx.fillStyle = nucleusGrad(ctx, rn);
    ctx.fill();
    ctx.strokeStyle = 'rgba(90,68,8,.55)';
    ctx.lineWidth = 1;
    ctx.stroke();
    latTxt(ctx, o.sym, 0, 0.5, Math.max(8, rn * 0.95), '#3a2a06', 800, 'center');
    ctx.restore();
  }
  function skipHas(skip, i, j) {
    for (var k = 0; k < skip.length; k++) if (skip[k][0] === i && skip[k][1] === j) return true;
    return false;
  }

  /* أيون: دايرة بلون الشحنة + الرمز + الشحنة فوق */
  function drawIon(ctx, o) {
    var r = o.r, sign = o.chg > 0 ? '+' : '−';
    var mag = Math.abs(o.chg);
    var main = o.chg > 0 ? COL.pos : COL.neg;
    ctx.save();
    ctx.translate(o.x, o.y);
    if (o.scale != null && o.scale !== 1) ctx.scale(o.scale, o.scale);

    ctx.beginPath();
    ctx.arc(0, 0, r * 1.55, 0, TAU);
    ctx.fillStyle = (o.chg > 0 ? 'rgba(255,196,107,' : 'rgba(127,216,184,') + (0.10 + 0.06 * (o.glow || 0)) + ')';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.fillStyle = 'rgba(9,34,27,.92)';
    ctx.fill();
    ctx.strokeStyle = main;
    ctx.lineWidth = 2;
    ctx.stroke();

    latTxt(ctx, o.sym, -r * 0.13, r * 0.06, r * 0.9, main, 800, 'center');
    /* الشحنة جوه الدايرة على اليمين فوق */
    latTxt(ctx, sign + (mag > 1 ? String(mag) : ''), r * 0.52, -r * 0.5, r * 0.62, main, 800, 'center');
    ctx.restore();
  }

  /* ------------------------------ الخطوة ١ ------------------------------- */
  /* المساحة المفيدة فوق الشريط السفلي للشرح */
  function bodyH(H) { return Math.max(120, H - (H < 250 ? 54 : 62)); }

  /* ============================ الكاميرا ================================
     كل مشهد له مسار كاميرا (زوم + بان) بيتحسب من الزمن، فمفيش تراكم أخطاء
     ولا اهتزاز، والفيديو بيتسجل منه إطارات ثابتة.                        */
  function spring(k) { k = clamp(k, 0, 1); return 1 - Math.exp(-5.2 * k) * Math.cos(9.2 * k); }
  function smoothstep(k) { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); }

  function keysAt(keys, t) {
    var last = keys[keys.length - 1], i, a, b, k;
    if (t <= keys[0].t) return keys[0];
    if (t >= last.t) return last;
    for (i = 0; i < keys.length - 1; i++) {
      a = keys[i]; b = keys[i + 1];
      if (t >= a.t && t <= b.t) {
        k = smoothstep((t - a.t) / (b.t - a.t));
        return { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), z: lerp(a.z, b.z, k) };
      }
    }
    return last;
  }

  /* إسقاط منظوري: الطبقات على أعماق مختلفة بتتحرك وتتكبر بنِسب مختلفة */
  function layerXf(ctx, W, H, cam, d) {
    var f = 1200, cz = f / cam.z, s = f / (d + cz);
    ctx.translate(W / 2, H / 2);
    ctx.scale(s, s);
    ctx.translate(-cam.x, -cam.y);
    return s;
  }
  /* اهتزاز كاميرا بيخمد بعد الحدث المهم */
  function shakeOf(t, at, amp) {
    if (t < at) return { x: 0, y: 0 };
    var k = clamp((t - at) / 0.85, 0, 1);
    var e = (1 - k) * (1 - k) * amp;
    return { x: Math.sin((t - at) * 62) * e, y: Math.cos((t - at) * 47) * e * 0.8 };
  }

  function camFor(stage, W, H, S) {
    var t = S.t, bh = bodyH(H), r, cx, cy, R, naX, clX, apex, fly, ex, ey, base, follow, cell;
    if (S.reduced) return { x: W * 0.5, y: bh * 0.52, z: 1 };
    if (stage === 0) {
      r = Math.min(W * 0.26, bh * 0.34);
      cx = W * 0.5; cy = bh * 0.55;
      return keysAt([
        { t: 0.00, x: cx - W * 0.12, y: cy + H * 0.05, z: 0.70 },
        { t: 1.20, x: cx, y: cy, z: 1.02 },
        { t: 2.80, x: cx + r * 0.26, y: cy - r * 0.34, z: 1.30 },
        { t: 4.40, x: cx, y: cy, z: 1.08 },
        { t: 6.00, x: cx, y: cy, z: 1.16 }
      ], t);
    }
    if (stage === 1) {
      R = clamp(Math.min(W * 0.145, bh * 0.26), 24, 74);
      cy = bh * 0.56;
      naX = W * 0.755; clX = W * 0.245;
      apex = Math.max(56, bh * 0.28);
      fly = ease(clamp((t - 3.2) / 2.2, 0, 1));
      ex = lerp(naX, clX, fly);
      ey = cy - apex * 4 * fly * (1 - fly);
      base = keysAt([
        { t: 0.00, x: (naX + clX) / 2 + W * 0.10, y: cy + H * 0.04, z: 0.72 },
        { t: 1.00, x: (naX + clX) / 2, y: cy, z: 0.98 },
        { t: 2.60, x: (naX + clX) / 2, y: cy - apex * 0.35, z: 1.08 },
        { t: 6.20, x: (naX + clX) / 2, y: cy, z: 1.10 },
        { t: 9.00, x: (naX + clX) / 2, y: cy, z: 1.22 },
        { t: 11.0, x: (naX + clX) / 2, y: cy, z: 1.16 }
      ], t);
      follow = clamp((t - 3.0) / 0.7, 0, 1) * (1 - clamp((t - 5.6) / 0.7, 0, 1));
      if (follow > 0.001) {
        base.x = lerp(base.x, ex, follow * 0.8);
        base.y = lerp(base.y, ey, follow * 0.8);
        base.z = lerp(base.z, 1.45, follow);
      }
      return base;
    }
    if (stage === 2) {
      cell = Math.min(W * 0.235, bh * 0.28);
      cx = W * 0.5; cy = bh * 0.5;
      return keysAt([
        { t: 0.00, x: cx + cell * 0.45, y: cy + cell * 0.2, z: 1.10 },
        { t: 1.60, x: cx + cell * 0.3, y: cy + cell * 0.1, z: 1.05 },
        { t: 4.20, x: cx, y: cy, z: 0.96 },
        { t: 7.00, x: cx, y: cy, z: 1.04 }
      ], t);
    }
    if (stage === 4) return camShot(W, H, S);
    R = clamp(Math.min(W * 0.15, bh * 0.24), 22, 60);
    cx = W * 0.5; cy = bh * 0.52;
    return keysAt([
      { t: 0.00, x: cx, y: cy, z: 0.74 },
      { t: 1.10, x: cx, y: cy, z: 1.02 },
      { t: 3.20, x: cx, y: cy, z: 1.26 },
      { t: 6.00, x: cx + R * 0.18, y: cy, z: 1.14 },
      { t: 9.00, x: cx, y: cy, z: 1.20 }
    ], t);
  }

  /* ========================= الخلفية والعمق ============================ */
  var MOTES = null;
  function motes() {
    if (MOTES) return MOTES;
    MOTES = [];
    var seed = 987654321, i, rnd = function () {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      return seed / 0x7fffffff;
    };
    for (i = 0; i < 26; i++) {
      MOTES.push({
        x: rnd(), y: rnd(), r: 0.7 + rnd() * 1.9,
        a: 0.05 + rnd() * 0.14, p: 0.20 + rnd() * 0.60, ph: rnd() * TAU
      });
    }
    return MOTES;
  }
  function washGrad(ctx, W, H, tone) {
    var key = 'w' + Math.round(W) + 'x' + Math.round(H) + tone;
    if (gradCache[key]) return gradCache[key];
    var g = ctx.createRadialGradient(W * 0.5, H * 0.42, 0, W * 0.5, H * 0.42, Math.max(W, H) * 0.72);
    if (tone === 0) {
      g.addColorStop(0, 'rgba(200,165,60,.13)');
      g.addColorStop(0.55, 'rgba(120,170,140,.05)');
      g.addColorStop(1, 'rgba(7,33,26,0)');
    } else {
      g.addColorStop(0, 'rgba(143,216,192,.12)');
      g.addColorStop(0.55, 'rgba(200,165,60,.05)');
      g.addColorStop(1, 'rgba(7,33,26,0)');
    }
    gradCache[key] = g;
    return g;
  }
  function paintBackdrop(ctx, W, H, S, cam) {
    var t = S.reduced ? 0 : S.t, i, p, x, y;
    ctx.fillStyle = bgGrad(ctx, W, H);
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = washGrad(ctx, W, H, S.stage >= 2 ? 1 : 0);
    ctx.fillRect(0, 0, W, H);
    var dx = (cam.x - W / 2), dy = (cam.y - H / 2);
    var m = motes();
    /* طبقة بعيدة (أبطأ وأصغر) ثم قريبة (أسرع وأكبر) = عمق حقيقي */
    for (i = 0; i < m.length; i++) {
      p = m[i];
      var far = i % 3 !== 0;
      var k = far ? p.p * 0.35 : p.p * 1.9;
      var rr = far ? p.r * 0.75 : p.r * 1.9;
      var aa = far ? p.a * 0.75 : p.a * 0.55;
      x = p.x * W - dx * k + Math.sin(t * 0.45 + p.ph) * (far ? 5 : 14) * p.p;
      y = p.y * H - dy * k + Math.cos(t * 0.37 + p.ph) * (far ? 4 : 12) * p.p;
      x = ((x % W) + W) % W;
      y = ((y % H) + H) % H;
      ctx.beginPath();
      ctx.arc(x, y, rr, 0, TAU);
      ctx.fillStyle = 'rgba(239,220,166,' + aa + ')';
      ctx.fill();
    }
  }
  /* أشعة ضوء من المصدر (النواة) */
  function lightRays(ctx, x, y, r, t, alpha) {
    if (alpha <= 0.01) return;
    var n = 9, i, a, w;
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = alpha;
    for (i = 0; i < n; i++) {
      a = (i / n) * TAU + (t || 0) * 0.12;
      w = 0.10 + 0.05 * Math.sin(t * 1.7 + i);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, r, a - w, a + w);
      ctx.closePath();
      ctx.fillStyle = 'rgba(239,220,166,.055)';
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  }
  /* توهج ناعم بدل filter:blur (ممنوع على أندرويد) */
  function heroGlow(ctx, x, y, r, a, key) {
    var k = 'h' + key + Math.round(r / 4);
    var g = gradCache[k];
    if (!g) {
      g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
      g.addColorStop(0, 'rgba(239,220,166,' + a + ')');
      g.addColorStop(0.45, 'rgba(200,165,60,' + (a * 0.45) + ')');
      g.addColorStop(1, 'rgba(200,165,60,0)');
      gradCache[k] = g;
    }
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  /* فلاش انتقال سينمائي بين المشاهد */
  function flash(ctx, W, H, S) {
    if (S.reduced) return;
    var k = clamp(S.t / 0.55, 0, 1);
    if (k >= 1) return;
    var a = Math.round((1 - k) * (1 - k) * 16) / 100;
    var key = 'fl' + a + Math.round(W) + 'x' + Math.round(H);
    var g = gradCache[key];
    if (!g) {
      g = ctx.createRadialGradient(W * 0.5, H * 0.45, 0, W * 0.5, H * 0.45, Math.max(W, H) * 0.8);
      g.addColorStop(0, 'rgba(239,220,166,' + a + ')');
      g.addColorStop(1, 'rgba(239,220,166,0)');
      gradCache[key] = g;
    }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }
  /* عداد بيلف قبل ما يستقر على الرقم */
  function rollNum(target, t, settle) {
    if (t >= settle) return target;
    var ph = Math.floor(t * 16) + 3;
    return (target + 10 - (ph % 10)) % 10;
  }

  /* تكافؤ العنصر من المدار الأخير */
  function paintValence(ctx, W, H, S) {
    var e = S.el, n = e.shells.length;
    var bh = bodyH(H);
    var r = Math.min(W * 0.26, bh * 0.34);
    var cx = W * 0.5, cy = bh * 0.55;
    var pulse = S.reduced ? 0.7 : 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(S.t * 2.0));
    var ent = S.reduced ? 1 : spring(clamp(S.t / 0.8, 0, 1));

    heroGlow(ctx, cx, cy, r * 2.35, 0.10 + 0.05 * pulse, 'v');
    lightRays(ctx, cx, cy, r * 2.05, S.reduced ? 0.4 : S.t, 0.85);
    drawAtom(ctx, {
      cx: cx, cy: cy, r: r, shells: e.shells, rings: n, sym: e.sym,
      rotate: S.reduced ? 0.4 : S.t * 0.22, outerGlow: pulse,
      scale: 0.86 + 0.14 * ent, ent: ent
    });

    /* مؤشر المدار الأخير: قوس قصير فوق الحلقة الأخيرة + التسمية فوقه */
    ctx.beginPath();
    ctx.arc(cx, cy, r + 7, -Math.PI * 0.68, -Math.PI * 0.32 + TAU * (ent - 1) * 0.35);
    ctx.strokeStyle = 'rgba(239,220,166,.55)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    if (ent > 0.5) {
      ctx.globalAlpha = clamp((ent - 0.5) * 2, 0, 1);
      txt(ctx, 'المدار الأخير', cx, cy - r - 20, Math.max(10, Math.min(13, W * 0.033)), COL.gold2, 700, 'center');
      ctx.globalAlpha = 1;
    }

    /* كبسولة التكافؤ: الرقم بيلف وبعدها بيستقر مع رجة spring */
    var vT = valOf(e);
    var vShow = vT;
    var vPop = S.reduced ? 1 : (S.t < 1.05 ? 0.92 : 1 + 0.22 * Math.max(0, 1 - (S.t - 1.05) / 0.42));
    hud.push({ text: 'التكافؤ = ' + ar(vShow), right: true, scale: vPop, bg: 'rgba(200,165,60,.20)', fg: COL.gold2 });

    hits.push({ kind: 'atom', x: cx, y: cy, r: r, sym: e.sym, info: infoAtom(e) });
    var ri = Math.max(9, r * 0.30) + (r - Math.max(9, r * 0.30));
    var j, a, ex, ey;
    for (j = 0; j < outerOf(e); j++) {
      a = -Math.PI / 2 + (S.reduced ? 0.4 : S.t * 0.22) + j * TAU / outerOf(e);
      ex = cx + Math.cos(a) * ri;
      ey = cy + Math.sin(a) * ri;
      hits.push({ kind: 'e', x: ex, y: ey, r: 13, info: 'ده إلكترون في المدار الأخير. هو اللي بيحدد تكافؤ العنصر.' });
    }
  }

  /* ------------------------------ الخطوة ٢ ------------------------------- */
  /* الصوديوم بيدي إلكترون والكلور بياخده: الإلكترون بيسافر في قوس واضح */
  function paintTransfer(ctx, W, H, S) {
    var t = S.t, reduced = S.reduced;
    var bh = bodyH(H);
    var R = clamp(Math.min(W * 0.145, bh * 0.26), 24, 74);
    var cy = bh * 0.56;
    var lift = ease(clamp((t - 2.0) / 0.9, 0, 1));
    var fly = ease(clamp((t - 3.2) / 2.2, 0, 1));
    var arr = ease(clamp((t - 5.4) / 0.9, 0, 1));
    var attr = ease(clamp((t - 6.4) / 1.8, 0, 1));

    var shift = 12 * attr;
    var naX = W * 0.755 - shift, clX = W * 0.245 + shift;
    var rNa = R, rCl = R * 0.94;
    var ent = S.reduced ? 1 : spring(clamp(t / 0.7, 0, 1));
    var morphNa = S.reduced ? 0 : ease(clamp((t - 2.0) / 1.4, 0, 1));
    var morphCl = S.reduced ? 0 : ease(clamp((t - 4.6) / 1.2, 0, 1));

    /* القوس */
    var p0x = naX - rNa, p0y = cy;
    var p1x = clX + rCl, p1y = cy;
    var cpx = (p0x + p1x) / 2, cpy = cy - Math.max(56, bh * 0.28);

    function bez(k) {
      var u = 1 - k;
      return {
        x: u * u * p0x + 2 * u * k * cpx + k * k * p1x,
        y: u * u * p0y + 2 * u * k * cpy + k * k * p1y
      };
    }

    /* مسار خفيف */
    ctx.beginPath();
    ctx.moveTo(p0x, p0y);
    ctx.quadraticCurveTo(cpx, cpy, p1x, p1y);
    ctx.setLineDash([4, 6]);
    ctx.strokeStyle = 'rgba(255,209,102,.42)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.setLineDash([]);

    /* ذرة الصوديوم: مستوى M فاضي (الإلكترون المسافر هو اللي فيه) */
    var naShells = [2, 8];
    heroGlow(ctx, naX, cy, rNa * 2.3, 0.11, 'na');
    heroGlow(ctx, clX, cy, rCl * 2.3, 0.09, 'cl');
    drawAtom(ctx, {
      cx: naX, cy: cy, r: rNa, shells: naShells, rings: 3, sym: 'Na',
      rotate: reduced ? 0.3 : t * 0.18, outerGlow: 0.5 + 0.5 * (reduced ? 0.5 : Math.sin(t * 2.2)),
      ent: ent, shrink: morphNa * 0.16
    });
    /* ذرة الكلور */
    var clOuter = (arr > 0.5) ? 8 : 7;
    drawAtom(ctx, {
      cx: clX, cy: cy, r: rCl, shells: [2, 8, clOuter], rings: 3, sym: 'Cl',
      rotate: reduced ? 0.3 : -t * 0.16, outerGlow: 0.35,
      ent: ent, shrink: -morphCl * 0.07
    });

    /* الإلكترون: مكانه قبل ما يطير، بعدين على القوس، بعدين جوه الكلور */
    var er = Math.max(3.4, R * 0.075);
    if (fly <= 0) {
      var liftY = -18 * lift, liftX = -8 * lift;
      drawElectron(ctx, p0x + liftX, p0y + liftY, er * (1 + 0.3 * lift), 0.55 + 0.45 * lift);
      hits.push({ kind: 'e', x: p0x + liftX, y: p0y + liftY, r: 14, info: 'إلكترون الصوديوم اللي في المدار الأخير. هيسيب الذرة ويروح للكلور.' });
    } else if (fly < 1) {
      var q, pt, kk;
      for (kk = 0; kk < 11; kk++) {
        q = fly - kk * 0.026;
        if (q <= 0) continue;
        pt = bez(q);
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, er * (1 - kk * 0.07), 0, TAU);
        ctx.fillStyle = 'rgba(255,209,102,' + (0.42 - kk * 0.036) + ')';
        ctx.fill();
      }
      pt = bez(fly);
      drawElectron(ctx, pt.x, pt.y, er * 1.15, 0.9);
      hits.push({ kind: 'e', x: pt.x, y: pt.y, r: 15, info: 'الإلكترون في السكة: سايب الصوديوم ورايح للكلور.' });
    }

    if (fly > 0.05) {
      var q2 = bez(Math.min(1, fly + 0.06)), q1 = bez(Math.max(0, fly - 0.02));
      var ang = Math.atan2(q2.y - q1.y, q2.x - q1.x);
      arrowHead(ctx, q2.x, q2.y, ang, 'rgba(255,209,102,.85)');
    }

    /* الشحنات بعد الانتقال: شارة فوق كل ذرة */
    if (arr > 0.01) {
      ctx.globalAlpha = arr;
      var br = Math.max(8, rNa * 0.19);
      badge(ctx, naX, cy - rNa - br * 1.25, br, '+', COL.pos);
      badge(ctx, clX, cy - rCl - br * 1.25, br, '−', COL.neg);
      ctx.globalAlpha = 1;
    }

    /* أسماء العناصر + رمز الأيون */
    var lsz = Math.max(10, Math.min(13, W * 0.032));
    txt(ctx, 'صوديوم', naX, cy + rNa + 15, lsz, 'rgba(234,247,241,.82)', 700, 'center');
    txt(ctx, 'كلور', clX, cy + rCl + 15, lsz, 'rgba(234,247,241,.82)', 700, 'center');
    if (arr > 0.5) {
      ctx.globalAlpha = arr;
      ionLabel(ctx, 'Na', '+', naX, cy + rNa + 33, lsz * 1.05, COL.pos);
      ionLabel(ctx, 'Cl', '−', clX, cy + rCl + 33, lsz * 1.05, COL.neg);
      ctx.globalAlpha = 1;
    }

    /* الجذب بين الأيونين */
    if (attr > 0.02) {
      ctx.globalAlpha = attr;
      var y2 = cy + R * 0.46;
      var x1 = clX + rCl * 0.92, x2 = naX - rNa * 0.92;
      ctx.beginPath();
      ctx.moveTo(x1, y2);
      ctx.lineTo(x2, y2);
      ctx.setLineDash([5, 5]);
      ctx.lineDashOffset = reduced ? 0 : -t * 18;
      ctx.strokeStyle = 'rgba(239,220,166,.85)';
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.lineDashOffset = 0;
      arrowHead(ctx, x2, y2, 0, 'rgba(239,220,166,.95)');
      arrowHead(ctx, x1, y2, Math.PI, 'rgba(239,220,166,.95)');
      txt(ctx, 'جذب', (x1 + x2) / 2, y2 - 12, Math.max(9, lsz * 0.85), COL.gold2, 700, 'center');
      ctx.globalAlpha = 1;
    }

    hits.push({ kind: 'atom', x: naX, y: cy, r: rNa, sym: 'Na', info: arr > 0.5 ? 'الصوديوم فقد إلكترون فبقى أيون موجب (Na⁺).' : 'الصوديوم عنده ١ إلكترون في المدار الأخير، فبيديه بسهولة.' });
    hits.push({ kind: 'atom', x: clX, y: cy, r: rCl, sym: 'Cl', info: arr > 0.5 ? 'الكلور خد إلكترون فبقى أيون سالب (Cl⁻).' : 'الكلور ناقصه إلكترون واحد، فبياخده.' });
  }

  /* رمز أيون: الرمز اللاتيني وبعده الشحنة كأُس */
  function ionLabel(ctx, sym, sign, x, y, size, color) {
    ctx.font = '800 ' + size + 'px "Segoe UI",Tahoma,sans-serif';
    var w = ctx.measureText(sym).width;
    latTxt(ctx, sym, x - size * 0.30, y, size, color, 800, 'center');
    latTxt(ctx, sign, x - size * 0.30 + w / 2 + size * 0.16, y - size * 0.46, size * 0.66, color, 800, 'center');
  }
  function badge(ctx, x, y, r, sign, color) {
    ctx.beginPath();
    ctx.arc(x, y, r * 1.9, 0, TAU);
    ctx.fillStyle = (sign === '+' ? 'rgba(255,196,107,.16)' : 'rgba(127,216,184,.16)');
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.strokeStyle = 'rgba(9,34,27,.55)';
    ctx.lineWidth = 1;
    ctx.stroke();
    latTxt(ctx, sign, x, y + 0.5, r * 1.5, '#0a1f18', 800, 'center');
  }
  function arrowHead(ctx, x, y, ang, color) {
    var s = 6;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - Math.cos(ang - 0.4) * s, y - Math.sin(ang - 0.4) * s);
    ctx.lineTo(x - Math.cos(ang + 0.4) * s, y - Math.sin(ang + 0.4) * s);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }

  /* ------------------------------ الخطوة ٣ ------------------------------- */
  /* الرابطة الأيونية: الأيونات بتترتب في شبكة بلورية */
  function paintIonic(ctx, W, H, S) {
    var t = S.t, reduced = S.reduced;
    var bh = bodyH(H);
    var cell = Math.min(W * 0.235, bh * 0.28);
    var cx = W * 0.5, cy = bh * 0.5;
    var r = cell * 0.30;
    var grid = [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [0, 2], [1, 2], [2, 2]];
    var i, gx, gy, x, y, chg, appear, sc;

    /* خطوط الجذب بين الأيونات المتجاورة */
    var lineA = clamp((t - 2.6) / 1.2, 0, 1);
    if (lineA > 0.01) {
      ctx.globalAlpha = 0.35 * lineA;
      ctx.strokeStyle = 'rgba(239,220,166,.8)';
      ctx.lineWidth = 1;
      for (i = 0; i < 9; i++) {
        gx = grid[i][0]; gy = grid[i][1];
        x = cx + (gx - 1) * cell;
        y = cy + (gy - 1) * cell;
        if (gx < 2) {
          ctx.beginPath();
          ctx.moveTo(x + r, y);
          ctx.lineTo(x + cell - r, y);
          ctx.stroke();
        }
        if (gy < 2) {
          ctx.beginPath();
          ctx.moveTo(x, y + r);
          ctx.lineTo(x, y + cell - r);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
    }

    for (i = 0; i < 9; i++) {
      gx = grid[i][0]; gy = grid[i][1];
      x = cx + (gx - 1) * cell;
      y = cy + (gy - 1) * cell;
      chg = ((gx + gy) % 2 === 0) ? 1 : -1;
      appear = S.reduced ? 1 : spring(clamp((t - i * 0.16) / 0.62, 0, 1));
      if (appear <= 0.01) continue;
      sc = 0.55 + 0.45 * appear;
      ctx.globalAlpha = appear;
      drawIon(ctx, {
        x: x, y: y, r: r, sym: chg > 0 ? 'Na' : 'Cl', chg: chg, scale: sc,
        glow: reduced ? 0 : (0.5 + 0.5 * Math.sin(t * 1.6 + i * 0.6))
      });
      ctx.globalAlpha = 1;
      hits.push({
        kind: 'ion', x: x, y: y, r: r * 1.5,
        info: chg > 0 ? 'أيون صوديوم موجب (Na⁺): فقد إلكترون.' : 'أيون كلور سالب (Cl⁻): خد إلكترون.'
      });
    }

    hud.push({ text: 'شبكة بلورية', right: true, bg: 'rgba(200,165,60,.20)', fg: COL.gold2 });
  }

  /* ------------------------------ الخطوة ٤ ------------------------------- */
  /* الرابطة التساهمية: الذرتين بيتشاركوا إلكترونات في منطقة واحدة */
  var COV = {
    Cl: { sym: 'Cl', ar: 'كلور', shells: [2, 8, 7], pairs: 1, name: 'الكلور' },
    O:  { sym: 'O',  ar: 'أكسجين', shells: [2, 6], pairs: 2, name: 'الأكسجين' },
    H:  { sym: 'H',  ar: 'هيدروجين', shells: [1], pairs: 1, name: 'الهيدروجين' }
  };

  function paintCovalent(ctx, W, H, S) {
    var t = S.t, reduced = S.reduced;
    var c = COV[S.pair] || COV.Cl;
    var bh = bodyH(H);
    var R = clamp(Math.min(W * 0.15, bh * 0.24), 22, 60);
    var cx = W * 0.5, cy = bh * 0.52;
    var k = S.reduced ? 1 : spring(clamp((t - 0.4) / 1.7, 0, 1));
    var d = lerp(R * 3.0, R * 1.78, k);
    var half = d / 2;
    var lx = cx - half, rx = cx + half;
    var outer = c.shells[c.shells.length - 1];
    var own = outer - c.pairs;
    var rot = Math.PI / 2 + Math.PI / Math.max(1, own);

    /* منطقة المشاركة */
    ctx.beginPath();
    ctx.ellipse(cx, cy, d * 0.62, R * 0.92, 0, 0, TAU);
    ctx.fillStyle = 'rgba(255,209,102,' + (0.05 + 0.07 * k) + ')';
    ctx.fill();

    var covShells = c.shells.slice(0, c.shells.length - 1).concat([own]);
    drawAtom(ctx, {
      cx: lx, cy: cy, r: R, shells: covShells, rings: c.shells.length, sym: c.sym, rotate: rot, outerGlow: 0.4
    });
    drawAtom(ctx, {
      cx: rx, cy: cy, r: R, shells: covShells, rings: c.shells.length, sym: c.sym, rotate: rot + Math.PI, outerGlow: 0.4
    });

    /* الإلكترونات المشتركة بتلف حوالين الذرتين */
    var ax = R * 0.66, ay = R * 0.52, p, a, ex, ey, j;
    ctx.beginPath();
    ctx.ellipse(cx, cy, ax, ay, 0, 0, TAU);
    ctx.setLineDash([3, 6]);
    ctx.strokeStyle = 'rgba(255,209,102,.38)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.setLineDash([]);
    for (p = 0; p < c.pairs; p++) {
      for (j = 0; j < 2; j++) {
        a = (reduced ? 0.4 : t * 1.1) + p * Math.PI / c.pairs + j * Math.PI;
        ex = cx + Math.cos(a) * ax;
        ey = cy + Math.sin(a) * ay;
        drawElectron(ctx, ex, ey, Math.max(4.2, R * 0.115), 1);
        ctx.beginPath();
        ctx.arc(ex, ey, Math.max(7, R * 0.185), 0, TAU);
        ctx.strokeStyle = 'rgba(255,233,170,.9)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        hits.push({
          kind: 'e', x: ex, y: ey, r: 14,
          info: 'إلكترون مشترك: بيلف حوالين الذرتين الاتنين، وهو اللي بيعمل الرابطة التساهمية.'
        });
      }
    }

    txt(ctx, c.name, cx, cy + R + 26, Math.max(10, Math.min(13, W * 0.032)), 'rgba(234,247,241,.82)', 700, 'center');
    hud.push({ text: c.pairs > 1 ? 'رابطة تساهمية (زوجين)' : 'رابطة تساهمية', right: true, bg: 'rgba(200,165,60,.20)', fg: COL.gold2 });

    var need2 = c.sym === 'H' ? 1 : 8 - outer;
    hits.push({ kind: 'atom', x: lx, y: cy, r: R, sym: c.sym, info: 'ذرة ' + c.ar + ': المدار الأخير فيه ' + ar(outer) + ' إلكترون، وناقصها ' + ar(need2) + '، بس مش بتاخدهم — بتشارك.' });
    hits.push({ kind: 'atom', x: rx, y: cy, r: R, sym: c.sym, info: 'ذرة ' + c.ar + ': بتشارك إلكتروناتها مع الذرة التانية، والزوج المشترك بيلف حوالين الاتنين.' });
  }

  function infoAtom(e) {
    var o = outerOf(e), v = valOf(e);
    if (e.how === 'give') return e.ar + ': المدار الأخير فيه ' + ar(o) + ' إلكترون ← التكافؤ ' + ar(v) + '، وبيديهم بسهولة ← أيون موجب.';
    if (e.how === 'take') return e.ar + ': المدار الأخير فيه ' + ar(o) + ' إلكترون ← ناقصه ' + ar(v) + ' ← التكافؤ ' + ar(v) + '، وبياخدهم ← أيون سالب.';
    return e.ar + ': المدار الأخير فيه ' + ar(o) + ' إلكترون ← التكافؤ ' + ar(v) + '، وبيشاركهم مع عنصر تاني.';
  }

  /* ------------------------------- الخطوات ------------------------------- */
  var STAGES = [
    { id: 'valence', label: '١ التكافؤ', dur: 6 },
    { id: 'transfer', label: '٢ الإلكترون بيسافر', dur: 11 },
    { id: 'ionic', label: '٣ الرابطة الأيونية', dur: 7 },
    { id: 'covalent', label: '٤ الرابطة التساهمية', dur: 9 },
    { id: 'shot', label: '٥ التفاعل كامل', dur: 26 }
  ];

  /* ------------------------- الشرح الصوتي (مدد حقيقية) -------------------------
     المدد دي مأخوذة من ملفات الحزمة نفسها بـ ffprobe، مش تقديرية.
     لو الملفات مش موجودة، المكوّن بيرجع للحركة الذاتية من غير صوت.            */
  var NARR = {
    n1: 3.40, n2: 2.64, n3: 4.56,
    n4: 4.28, n5: 4.08, n6: 4.24, n7: 5.00,
    n8: 4.20, n9: 5.68,
    n10: 4.24, n11: 4.52,
    n12: 3.68, n13: 4.44, n14: 4.24, n15: 3.92, n16: 3.96
  };
  var BEATS = {
    0: [['n1', 'بص معايا على الذرة دي، اسمها صوديوم.'],
        ['n2', 'شايف الإلكترون اللي في الآخر لوحده ده؟'],
        ['n3', 'عندها إلكترون واحد بره، يعني تكافؤها واحد.']],
    1: [['n4', 'إلكترون واحد زيادة عندها، ومش مرتاح بيه خالص.'],
        ['n5', 'والكلور بالعكس، ناقصه إلكترون واحد بالظبط.'],
        ['n6', 'شوف الإلكترون ساب الصوديوم ورايح للكلور.'],
        ['n7', 'بقى الصوديوم موجب والكلور سالب، وبقوا يتجذبوا لبعض.']],
    2: [['n8', 'زي المغناطيس ما بيشد الحديد، الموجب بيشد السالب.'],
        ['n9', 'وبيرتبوا جنب بعض زي بلاط الأرضية، اسمها شبكة بلورية.']],
    3: [['n10', 'ساعات الذرتين مش بتدي ولا تاخد، بيتشاركوا.'],
        ['n11', 'بيبقى بينهم إلكترونات مشتركة بتلف حوالين الاتنين.']],
    4: [['n12', 'حطينا الخارصين في محلول كبريتات النحاس الأزرق.'],
        ['n13', 'أيون النحاس بيسحب إلكترونين من ذرة الخارصين.'],
        ['n14', 'الخارصين ساب المعدن وبقى أيون في المحلول.'],
        ['n15', 'والنحاس بقى معدن بني محمر على السطح.'],
        ['n16', 'وشوف اللون الأزرق راح، والمحلول بقى عديم اللون.']]
  };
  /* اسم ملف كل مشهد: <اسم المشهد>-<id>.mp3 زي ما اتولّدت في الحزمة */
  var SID = ['valence', 'transfer', 'ionic', 'covalent', 'reaction'];
  function beatSum(st) {
    var b = BEATS[st] || [], sum = 0, i;
    for (i = 0; i < b.length; i++) sum += NARR[b[i][0]] || 0;
    return sum;
  }

  /* إطارات النسخة الساكنة (prefers-reduced-motion): كل إطار لقطة كاملة */
  var FRAMES = [
    { stage: 0, t: 0.4 },
    { stage: 1, t: 0.6 },
    { stage: 1, t: 2.6 },
    { stage: 1, t: 4.2 },
    { stage: 1, t: 6.2 },
    { stage: 1, t: 9.4 },
    { stage: 2, t: 0.6 },
    { stage: 2, t: 4.2 },
    { stage: 3, t: 0.5 },
    { stage: 3, t: 3.4 },
    { stage: 4, t: 3.0 },
    { stage: 4, t: 9.0 },
    { stage: 4, t: 14.8 },
    { stage: 4, t: 22.0 }
  ];


  /* ============ المشهد ٥: لقطة واحدة متواصلة، كاميرا واحدة، صفر قطع ============
     الكيمياء من الكتاب ص٨:  Zn + CuSO₄ → ZnSO₄ + Cu
     المحلول الأزرق بيبقى عديم اللون، والنحاس بيترسب بني محمر على الخارصين.     */
  var SHOT = {
    zn: '#b7c0c2', cu: '#b4542a', cu2: '#4a7fc1', sol: '58,116,182'
  };

  function shotGeo(W, H) {
    var bh = bodyH(H);
    var R0 = Math.min(W * 0.19, bh * 0.23);
    return { R0: R0, cx: W * 0.5, cy: bh * 0.47, sp: R0 * 2.45, bh: bh, Rl: R0 * 0.50 };
  }
  function camShot(W, H, S) {
    var g = shotGeo(W, H), t = S.t;
    if (S.reduced) return { x: g.cx - g.sp * 0.28, y: g.cy - g.sp * 0.28, z: 0.92 };
    var sh = shakeOf(t, 13.6, 10), base = keysAt([
      { t: 0.0,  x: g.cx,                 y: g.cy,                  z: 1.62 },
      { t: 4.6,  x: g.cx,                 y: g.cy,                  z: 1.46 },
      { t: 8.6,  x: g.cx,                 y: g.cy - g.sp * 0.08,    z: 0.52 },
      { t: 11.4, x: g.cx - g.sp * 0.20,   y: g.cy - g.sp * 0.30,    z: 0.60 },
      { t: 15.2, x: g.cx - g.sp * 0.50,   y: g.cy - g.sp * 0.50,    z: 0.80 },
      { t: 19.0, x: g.cx - g.sp * 0.42,   y: g.cy - g.sp * 0.44,    z: 0.90 },
      { t: 23.0, x: g.cx - g.sp * 0.30,   y: g.cy - g.sp * 0.32,    z: 1.00 },
      { t: 26.0, x: g.cx - g.sp * 0.26,   y: g.cy - g.sp * 0.28,    z: 1.08 }
    ], t);
    base.x += sh.x / base.z;
    base.y += sh.y / base.z;
    return base;
  }

  /* ذرة معدن مبسّطة: بتستخدم وقت ما الكاميرا بعيدة (توفير إطارات) */
  function drawMatAtom(ctx, x, y, r, sym, col, sc, alpha, ring) {
    var key = 'ma' + col + Math.round(r);
    var g = gradCache[key];
    if (!g) {
      g = ctx.createRadialGradient(-r * 0.32, -r * 0.36, r * 0.08, 0, 0, r);
      g.addColorStop(0, 'rgba(255,255,255,.85)');
      g.addColorStop(0.28, col);
      g.addColorStop(1, 'rgba(20,30,28,.85)');
      gradCache[key] = g;
    }
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.scale(sc, sc);
    if (ring > 0.01) {
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.22, 0, TAU);
      ctx.strokeStyle = 'rgba(239,220,166,' + (0.35 * ring) + ')';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = 'rgba(8,24,20,.55)';
    ctx.lineWidth = 1;
    ctx.stroke();
    latTxt(ctx, sym, 0, 0.5, r * 0.78, 'rgba(12,30,26,.9)', 800, 'center');
    ctx.restore();
  }

  function paintShot(ctx, W, H, S) {
    var g = shotGeo(W, H), t = S.t, reduced = S.reduced;
    var i, j, ax, ay, d, ap, sc, half = 1.5, n = 4;

    var build = reduced ? 1 : clamp(t / 4.0, 0, 1);
    var heroOut = reduced ? 0 : clamp((t - 5.6) / 1.5, 0, 1);
    var matIn = reduced ? 1 : clamp((t - 5.2) / 1.6, 0, 1);

    /* ١) الذرة بتتبني: نواة ثم مدارات ثم إلكترونات */
    if (heroOut < 0.99) {
      var he = 1 - heroOut;
      ctx.globalAlpha = he;
      heroGlow(ctx, g.cx, g.cy, g.R0 * 2.1, 0.12, 'shot');
      lightRays(ctx, g.cx, g.cy, g.R0 * 1.85, reduced ? 0.4 : t, 0.5 * he);
      drawAtom(ctx, {
        cx: g.cx, cy: g.cy, r: g.R0, shells: [2, 8, 18, 2], rings: 4, sym: 'Zn',
        rotate: reduced ? 0.3 : t * 0.20, outerGlow: 0.45, ent: build
      });
      ctx.globalAlpha = 1;
    }

    /* ٢) الكاميرا بتبعد: شبكة ذرات الخارصين المعدنية */
    if (matIn > 0.01) {
      for (i = 0; i < n; i++) {
        for (j = 0; j < n; j++) {
          ax = g.cx + (i - half) * g.sp;
          ay = g.cy + (j - half) * g.sp;
          d = Math.sqrt((i - half) * (i - half) + (j - half) * (j - half));
          ap = reduced ? 1 : clamp((t - 5.2 - d * 0.30) / 1.1, 0, 1);
          if (ap <= 0.01) continue;
          sc = 0.55 + 0.45 * (reduced ? 1 : spring(ap));
          drawMatAtom(ctx, ax, ay, g.Rl, 'Zn', SHOT.zn, sc, matIn * clamp(ap * 1.6, 0, 1), 0);
        }
      }
    }

    /* ٣) المحلول الأزرق بيدخل، وبعدين لونه بيروح (أزرق ← عديم اللون) */
    var solIn = reduced ? 1 : clamp((t - 7.6) / 1.8, 0, 1);
    var solOut = reduced ? 1 : clamp((t - 15.2) / 6.0, 0, 1);
    var solA = solIn * (1 - solOut) * 0.34;
    if (solA > 0.004) {
      ctx.fillStyle = 'rgba(' + SHOT.sol + ',' + solA + ')';
      ctx.fillRect(-W, -H, W * 3, H * 3);
    }

    /* ٤) أيونات النحاس الأزرق في المحلول */
    var ionA = solIn * (1 - clamp((t - 15.0) / 3.0, 0, 1));
    if (ionA > 0.01) {
      var ions = [[2.6, -1.1], [3.1, 1.4], [-2.4, 1.7], [1.2, 2.6], [-1.4, -2.2]];
      for (i = 0; i < ions.length; i++) {
        ax = g.cx + ions[i][0] * g.sp + Math.sin((reduced ? 0 : t) * 0.8 + i) * 6;
        ay = g.cy + ions[i][1] * g.sp + Math.cos((reduced ? 0 : t) * 0.7 + i) * 6;
        ctx.globalAlpha = ionA * 0.85;
        ctx.beginPath();
        ctx.arc(ax, ay, g.Rl * 0.62, 0, TAU);
        ctx.fillStyle = SHOT.cu2;
        ctx.fill();
        ctx.strokeStyle = 'rgba(157,192,234,.8)';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        latTxt(ctx, 'Cu²⁺', ax, ay, g.Rl * 0.5, '#eaf3ff', 800, 'center');
        ctx.globalAlpha = 1;
      }
    }

    /* ٥) التفاعل: أيون النحاس بيقرب، بياخد إلكترونين، بيترسب نحاس */
    var rx = g.cx - g.sp * 0.5, ry = g.cy - g.sp * 0.5;
    var app = reduced ? 1 : ease(clamp((t - 9.2) / 3.0, 0, 1));
    var conv = reduced ? 1 : ease(clamp((t - 13.4) / 1.6, 0, 1));
    var ix = lerp(rx + g.sp * 1.55, rx + g.sp * 0.60, app);
    var iy = lerp(ry - g.sp * 1.35, ry - g.sp * 0.58, app);
    if (t > 8.6) {
      var rIon = g.Rl * 0.72;
      var col = conv > 0.5 ? SHOT.cu : SHOT.cu2;
      ctx.globalAlpha = 1 - conv * 0.15;
      ctx.beginPath();
      ctx.arc(ix, iy, rIon, 0, TAU);
      ctx.fillStyle = col;
      ctx.fill();
      ctx.strokeStyle = conv > 0.5 ? 'rgba(217,130,90,.9)' : 'rgba(157,192,234,.9)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      latTxt(ctx, conv > 0.5 ? 'Cu' : 'Cu²⁺', ix, iy, rIon * 0.62, '#fff', 800, 'center');
      ctx.globalAlpha = 1;

      /* الإلكترونين بيسافروا من الخارصين للنحاس */
      if (t > 11.4 && t < 14.4) {
        var k = clamp((t - 11.4) / 2.0, 0, 1);
        for (i = 0; i < 2; i++) {
          var kk = clamp(k * 1.35 - i * 0.18, 0, 1);
          var exx = lerp(rx + g.Rl * 0.6, ix, kk);
          var eyy = lerp(ry + g.Rl * 0.1 - i * 10, iy, kk) - Math.sin(kk * Math.PI) * 26;
          drawElectron(ctx, exx, eyy, Math.max(3.2, g.Rl * 0.20), 0.9);
        }
      }
    }

    /* ٦) النحاس بيترسب بني محمر على السطح، والخارصين بيسيب المعدن */
    var dep = reduced ? 1 : clamp((t - 13.8) / 3.4, 0, 1);
    if (dep > 0.01) {
      for (i = 0; i < 8; i++) {
        var ang = i * 0.79 + 0.4, rad = g.Rl * (0.92 + 0.12 * (i % 2));
        ax = rx + Math.cos(ang) * rad;
        ay = ry + Math.sin(ang) * rad;
        ctx.globalAlpha = dep * 0.92;
        ctx.beginPath();
        ctx.arc(ax, ay, g.Rl * (0.16 + 0.06 * (i % 3)) * dep, 0, TAU);
        ctx.fillStyle = SHOT.cu;
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    }
    var znOut = reduced ? 1 : clamp((t - 14.2) / 2.6, 0, 1);
    if (znOut > 0.01 && znOut < 0.995) {
      ctx.globalAlpha = 1 - znOut * 0.55;
      ctx.beginPath();
      var zx = rx - znOut * g.sp * 0.62, zy = ry - znOut * g.sp * 0.72;
      ctx.arc(zx, zy, g.Rl * 0.60, 0, TAU);
      ctx.fillStyle = 'rgba(183,192,194,.55)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(230,236,236,.8)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      latTxt(ctx, 'Zn²⁺', zx, zy, g.Rl * 0.48, '#eef6f4', 800, 'center');
      ctx.globalAlpha = 1;
    }

    /* ٧) الكاميرا بترجع تقرب على النحاس */
    if (t > 20.5) {
      var pa = clamp((t - 20.5) / 2.0, 0, 1);
      ctx.globalAlpha = pa * 0.9;
      heroGlow(ctx, rx, ry, g.Rl * 2.6, 0.10 * pa, 'cu');
      ctx.globalAlpha = 1;
    }

    hud.push({ text: 'التكافؤ = ٢', right: true, bg: 'rgba(200,165,60,.20)', fg: COL.gold2 });
    hits.push({ kind: 'atom', x: rx, y: ry, r: g.Rl * 1.6, sym: 'Zn', info: 'ذرة خارصين: فقدت إلكترونين وبقت أيون Zn²⁺، والنحاس أخدهم وترسب عليها.' });
  }

  function capFor(stage, t, S) {
    if (stage === 0) {
      var e = S.el, o = outerOf(e), v = valOf(e);
      return '«' + e.ar + '»: المدار الأخير فيه ' + ar(o) + ' إلكترون ← تكافؤه ' + ar(v) + '.';
    }
    if (stage === 1) {
      if (t < 2.0) return 'الصوديوم عنده إلكترون في المدار الأخير، والكلور ناقصه إلكترون.';
      if (t < 3.2) return 'الإلكترون بيسيب ذرة الصوديوم.';
      if (t < 5.4) return 'الإلكترون بيسافر من الصوديوم للكلور في قوس واضح.';
      if (t < 6.4) return 'الصوديوم بقى أيون موجب %Na⁺%، والكلور بقى أيون سالب %Cl⁻%.';
      return 'الأيون الموجب والسالب بيتجذبوا لبعض ← دي الرابطة الأيونية.';
    }
    if (stage === 4) {
      if (t < 4.4) return 'الخارصين: المدار الأخير فيه ٢ إلكترون ← تكافؤه ٢.';
      if (t < 7.6) return 'ذرّات الخارصين بتترتب جنب بعض، وده معدن الخارصين.';
      if (t < 11.0) return 'حطينا الخارصين في محلول كبريتات النحاس الأزرق.';
      if (t < 13.6) return 'أيون النحاس الأزرق بيسحب إلكترونين من ذرة الخارصين.';
      if (t < 17.0) return 'الخارصين بقى أيون Zn²⁺ ساب المعدن، والنحاس بقى معدن بني محمر.';
      return 'المحلول بقى عديم اللون، والنحاس اتكوّن على سطح الخارصين.';
    }
    if (stage === 2) {
      if (t < 2.6) return 'الأيونات بترتب نفسها في شبكة.';
      return 'شبكة بلورية: كل أيون موجب حواليه أيونات سالبة، وكل سالب حواليه موجب.';
    }
    var c = COV[S.pair] || COV.Cl;
    var need = c.sym === 'H' ? 1 : 8 - c.shells[c.shells.length - 1];
    if (t < 1.9) return 'ذرتين ' + c.ar + '، كل واحدة ناقصها ' + ar(need) + ' إلكترون، ومحدش بياخد من التاني.';
    return 'الذرتين بيتشاركوا ' + (c.pairs > 1 ? 'زوجين إلكترونات' : 'زوج إلكترونات') + ' بينهم ← رابطة تساهمية، مفيش إلكترون ساب ذرته.';
  }

  var hits = [];
  var hud = [];

  /* ------------------------------- النسخة -------------------------------- */
  function Inst(root, opts) {
    opts = opts || {};
    injectCSS();
    var self = this;
    var S = {
      stage: 0, t: 0, el: bySym('Na'), pair: 'Cl',
      running: true, reduced: false, tip: null, frame: 0,
      cam: { x: 150, y: 160, z: 1 }
    };
    var cv, ctx, wrap, capEl, tipEl, infoEl, fsCapEl, chipsEl, pairEl, btnPlay, btnPrev, btnNext;
    var W = 300, H = 320, dpr = 1, raf = null, last = 0, visible = true, lastCap = '', lastStage = -1;

    var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    S.reduced = !!(mq && mq.matches);

    /* ---------------------------- بناء الواجهة ---------------------------- */
    root.className = (root.className ? root.className + ' ' : '') + 'an-bond' + (opts.overlay ? ' an-bond-overlay' : '');
    root.setAttribute('data-fs-cap-inside', '1');
    root.setAttribute('data-an-bond-done', '1');
    root.innerHTML = '';

    var head = h('div', 'an-bond-head');
    var logo = h('div', 'an-bond-logo');
    logo.appendChild(lat('span', '', 'Na⁺'));
    head.appendChild(logo);
    var tt = h('div', '');
    tt.appendChild(h('div', 'an-bond-title', 'التكافؤ والأيونات والروابط'));
    tt.appendChild(h('div', 'an-bond-sub', 'الوحدة الأولى — تالتة إعدادي أزهري'));
    head.appendChild(tt);
    root.appendChild(head);

    var steps = h('div', 'an-bond-steps');
    var stepBtns = [];
    (function () {
      for (var i = 0; i < STAGES.length; i++) {
        (function (i) {
          var b = h('button', 'an-bond-step', STAGES[i].label);
          b.type = 'button';
          b.addEventListener('click', function () { setStage(i, true); });
          steps.appendChild(b);
          stepBtns.push(b);
        })(i);
      }
    })();
    root.appendChild(steps);

    wrap = h('div', 'an-bond-stage');
    cv = document.createElement('canvas');
    cv.className = 'an-bond-canvas';
    cv.setAttribute('data-fs-noscale', '1');
    capEl = h('div', 'an-bond-cap');
    tipEl = h('div', 'an-bond-tip');
    wrap.appendChild(cv);
    wrap.appendChild(capEl);
    wrap.appendChild(tipEl);
    root.appendChild(wrap);
    ctx = cv.getContext('2d');

    chipsEl = h('div', 'an-bond-chips');
    (function () {
      for (var i = 0; i < ELEMENTS.length; i++) {
        (function (e) {
          var b = h('button', 'an-bond-chip');
          b.type = 'button';
          b.appendChild(lat('span', 'an-bond-sym', e.sym));
          b.appendChild(h('span', '', e.ar));
          b.addEventListener('click', function () {
            S.el = e;
            S.t = 0;
            markChips();
            paint();
          });
          b.setAttribute('data-sym', e.sym);
          chipsEl.appendChild(b);
        })(ELEMENTS[i]);
      }
    })();
    root.appendChild(chipsEl);

    pairEl = h('div', 'an-bond-chips');
    (function () {
      var keys = ['Cl', 'O', 'H'], i;
      for (i = 0; i < keys.length; i++) {
        (function (k) {
          var b = h('button', 'an-bond-chip');
          b.type = 'button';
          b.appendChild(lat('span', 'an-bond-sym', COV[k].sym + '₂'));
          b.appendChild(h('span', '', COV[k].ar));
          b.addEventListener('click', function () {
            S.pair = k;
            S.t = 0;
            markPairs();
            paint();
          });
          b.setAttribute('data-pair', k);
          pairEl.appendChild(b);
        })(keys[i]);
      }
    })();
    root.appendChild(pairEl);

    var bar = h('div', 'an-bond-bar');
    btnPrev = h('button', 'an-bond-btn', 'اللي قبله');
    btnPlay = h('button', 'an-bond-btn solid', 'وقّف الحركة');
    btnNext = h('button', 'an-bond-btn', 'اللي بعده');
    btnPrev.type = btnPlay.type = btnNext.type = 'button';
    btnPrev.addEventListener('click', function () { step(-1); });
    btnNext.addEventListener('click', function () { step(1); });
    btnPlay.addEventListener('click', function () {
      S.running = !S.running;
      btnPlay.textContent = S.running ? 'وقّف الحركة' : 'كمّل الحركة';
      if (S.running) { startLoop(); if (auOn) { if (au) resumeAudio(); else playBeat(0); } }
      else { stopLoop(); if (au) au.pause(); }
      paint();
    });
    bar.appendChild(btnPrev);
    bar.appendChild(btnPlay);
    bar.appendChild(btnNext);
    root.appendChild(bar);

    infoEl = h('div', 'an-bond-info');
    fsCapEl = h('div', 'an-bond-fscap');
    infoEl.appendChild(fsCapEl);
    root.appendChild(infoEl);
    root.appendChild(h('div', 'an-bond-note', 'الأرقام من الكتاب: ص٦ (متسلسلة النشاط) وص٩ (المركب الأيوني = أيون موجب + أيون سالب). التكافؤ محسوب من المدار الأخير، مش محفوظ في جدول.'));

    /* ----------------------------- المقاسات ------------------------------- */
    /* ملء الشاشة: بنقيس العناصر الثابتة فعليًا من الـDOM، والمسرح بياخد الباقي */
    var forced = null, fsMetrics = { top: 0, bottom: 0, h: 0 };
    /* في الملء: المسرح بياخد الباقي بالـflex، وبنقيس اللي طلع فعلاً */
    function fsMeasure() {
      var rr = root.getBoundingClientRect();
      var sr = wrap.getBoundingClientRect();
      return {
        top: Math.round(sr.top - rr.top),
        bottom: Math.round(rr.bottom - sr.bottom),
        h: Math.round(sr.height)
      };
    }
    function fit() {
      dpr = Math.min(1.5, Math.max(1, window.devicePixelRatio || 1));
      var w, h, m;
      if (forced) {
        root.classList.add('an-bond-fs');
        root.dataset.fsLayout = 'self';
        root.style.height = forced.h + 'px';
        wrap.style.height = '';
        root.classList.remove('an-bond-compact');
        m = fsMeasure();
        /* القرار من المساحة الفعلية اللي طلعت، مش من رقم ثابت للشاشة */
        var raw = m.h;
        if (m.h < 400) {
          root.classList.add('an-bond-compact');
          m = fsMeasure();
        }
        if (m.h < 150) {
          wrap.style.height = '150px';
          m = fsMeasure();
        }
        m.raw = raw;
        m.compact = root.classList.contains('an-bond-compact');
        w = forced.w;
        h = m.h;
        fsMetrics = m;
      } else {
        root.classList.remove('an-bond-fs');
        root.classList.remove('an-bond-compact');
        root.removeAttribute('data-fs-layout');
        root.style.height = '';
        wrap.style.height = '';
        var r = wrap.getBoundingClientRect();
        w = r.width;
        h = r.height;
        fsMetrics = { top: 0, bottom: 0, h: Math.round(h) };
      }
      API._metrics = fsMetrics;
      W = Math.max(200, Math.round(w));
      H = Math.max(150, Math.round(h));
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      cv.style.width = '';
      cv.style.height = '';
      wrap.classList.toggle('an-bond-tight', H < 250);
      gradCache = {};
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      paint();
    }
    /* الحدث ممكن ييجي على حاوية اتعاد بناؤها، فبنسمعه على document وwindow
       وبنوزّعه على كل النسخ الشغالة، مش على root بس. */
    function onFs(d, isResize) {
      d = d || {};
      var has = !!(d.width && d.height);
      if (window.AZAN_DEBUG) console.log('[bond] fs event', JSON.stringify(d), 'resize=' + !!isResize);
      if (isResize && !forced) { fit(); return; }
      if (d.on === false || !has) { forced = null; fit(); return; }
      forced = { w: Math.round(d.width), h: Math.round(d.height) };
      fit();
      requestAnimationFrame(function () { requestAnimationFrame(fit); });
    }
    var api = {
      fs: function (d, isResize) { if (root.isConnected) onFs(d, isResize); },
      refit: function () { if (root.isConnected) fit(); }
    };
    LIVE.push(api);
    this._fs = api.fs;
    this._fit = api.refit;

    /* ------------------------------ الرسم -------------------------------- */
    function paint() {
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      hits = [];
      hud = [];
      var cam = camFor(S.stage, W, H, S);
      S.cam = cam;
      paintBackdrop(ctx, W, H, S, cam);
      ctx.save();
      ctx.translate(W / 2, H / 2);
      ctx.scale(cam.z, cam.z);
      ctx.translate(-cam.x, -cam.y);
      if (S.stage === 0) paintValence(ctx, W, H, S);
      else if (S.stage === 1) paintTransfer(ctx, W, H, S);
      else if (S.stage === 2) paintIonic(ctx, W, H, S);
      else if (S.stage === 3) paintCovalent(ctx, W, H, S);
      else paintShot(ctx, W, H, S);
      ctx.restore();
      /* عناصر الواجهة فوق الكادر: مش بتتحرك مع الكاميرا */
      for (var hi = 0; hi < hud.length; hi++) {
        var hd = hud[hi], hs = hd.scale || 1;
        ctx.save();
        if (hd.right) ctx.translate(W - 12, 20); else ctx.translate(12, 20);
        ctx.scale(hs, hs);
        pill(ctx, hd.text, 0, 0, Math.max(11, Math.min(14, W * 0.036)), hd.bg, hd.fg, hd.right ? 'right' : 'left');
        ctx.restore();
      }
      flash(ctx, W, H, S);
      vignette(ctx, W, H);
      if (!(auOn && auBeat >= 0)) {
        var cap = capFor(S.stage, S.t, S);
        if (cap !== lastCap) { lastCap = cap; setCap(cap); }
      }
    }

    function setCap(s) {
      if (fsCapEl) fsCapEl.textContent = s.replace(/%/g, '');
      capEl.innerHTML = '';
      var parts = s.split('%'), i;
      for (i = 0; i < parts.length; i++) {
        if (i % 2 === 1) capEl.appendChild(lat('span', '', parts[i]));
        else if (parts[i]) capEl.appendChild(document.createTextNode(parts[i]));
      }
    }

    /* --------------------------- الحلقة الزمنية --------------------------- */
    function startLoop() {
      if (S.reduced || raf) return;
      last = 0;
      raf = requestAnimationFrame(tick);
    }
    function stopLoop() {
      if (raf) { cancelAnimationFrame(raf); raf = null; }
    }
    /* ------------------------------ الصوت -------------------------------- */
    var au = null, auBeat = -1, auOn = !!(opts.audio !== false), auBase = opts.audioBase || API.audioBase || 'assets/audio/bond/';
    var needGesture = false;

    function beatsOf(st) { return BEATS[st] || []; }
    function stopAudio() {
      if (au) { try { au.onended = null; au.pause(); } catch (e) {} }
      au = null;
      auBeat = -1;
    }
    function audioElapsed() {
      var b = beatsOf(S.stage), i, sum = 0;
      for (i = 0; i < auBeat && i < b.length; i++) sum += NARR[b[i][0]] || 0;
      if (au) sum += au.currentTime || 0;
      return sum;
    }
    function playBeat(k) {
      var b = beatsOf(S.stage);
      if (!b[k]) return false;
      stopAudio();
      auBeat = k;
      var a = new Audio(auBase + (SID[S.stage] || 'bond') + '-' + b[k][0] + '.mp3');
      a.preload = 'auto';
      a.onended = function () {
        if (au !== a) return;
        if (beatsOf(S.stage)[auBeat + 1]) playBeat(auBeat + 1);
        else if (S.stage + 1 < STAGES.length) setStage(S.stage + 1, false);
        else { S.running = false; stopLoop(); btnPlay.textContent = 'شغّل من الأول'; }
      };
      a.onerror = function () { auOn = false; API._lastErr = a.src + ' :: ' + (a.error && a.error.code); };
      au = a;
      setCap(b[k][1]);
      lastCap = b[k][1];
      var pr = a.play();
      if (pr && pr.catch) pr.catch(function () { needGesture = true; auOn = false; });
      return true;
    }
    function resumeAudio() {
      if (!auOn) return;
      if (au && au.paused && S.running) { var pr = au.play(); if (pr && pr.catch) pr.catch(function () {}); }
      else if (auBeat < 0 && S.running) playBeat(0);
    }
    function onFirstGesture() {
      if (!needGesture) return;
      needGesture = false;
      auOn = true;
      playBeat(0);
      root.removeEventListener('click', onFirstGesture);
      root.removeEventListener('touchstart', onFirstGesture);
    }
    root.addEventListener('click', onFirstGesture);
    root.addEventListener('touchstart', onFirstGesture);

    function tick(now) {
      raf = requestAnimationFrame(tick);
      if (!last) last = now;
      var dt = (now - last) / 1000;
      last = now;
      if (dt > 0.12) dt = 0.12;
      if (!S.running || !visible) return;
      var dur = STAGES[S.stage].dur;
      if (auOn && au) {
        /* الخط الزمني بيتحكم فيه الصوت: كل خطوة = مدة ملفها */
        var total = beatSum(S.stage) || dur;
        var el = audioElapsed();
        S.t = clamp((el / total) * dur, 0, dur);
      } else {
        S.t += dt;
        if (S.t > dur) S.t = 0;
      }
      paint();
    }

    /* --------------------------- التنقل والخطوات -------------------------- */
    function setStage(i, userAction) {
      S.stage = i;
      S.t = 0;
      S.tip = null;
      tipEl.className = 'an-bond-tip';
      markSteps();
      markChips();
      markPairs();
      chipsEl.style.display = (i === 0 && !opts.overlay) ? 'flex' : 'none';
      pairEl.style.display = (i === 3 && !opts.overlay) ? 'flex' : 'none';
      btnPrev.style.display = S.reduced ? '' : 'none';
      btnNext.style.display = S.reduced ? '' : 'none';
      btnPlay.style.display = S.reduced ? 'none' : '';
      if (S.reduced) {
        var f = frameForStage(i);
        S.frame = f;
        S.t = FRAMES[f].t;
      }
      lastCap = '';
      updateInfo();
      paint();
      if (!S.reduced && S.running) startLoop();
      if (userAction) S.running = true;
      if (auOn) { stopAudio(); if (S.running) playBeat(0); }
    }
    function frameForStage(stage) {
      for (var i = 0; i < FRAMES.length; i++) if (FRAMES[i].stage === stage) return i;
      return 0;
    }
    function step(dir) {
      if (!S.reduced) {
        setStage((S.stage + dir + STAGES.length) % STAGES.length, true);
        return;
      }
      var nf = clamp(S.frame + dir, 0, FRAMES.length - 1);
      S.frame = nf;
      if (FRAMES[nf].stage !== S.stage) {
        S.stage = FRAMES[nf].stage;
        markSteps();
        chipsEl.style.display = (S.stage === 0 && !opts.overlay) ? 'flex' : 'none';
        pairEl.style.display = (S.stage === 3 && !opts.overlay) ? 'flex' : 'none';
        updateInfo();
      }
      S.t = FRAMES[nf].t;
      lastCap = '';
      paint();
    }
    function markSteps() {
      for (var i = 0; i < stepBtns.length; i++) stepBtns[i].className = 'an-bond-step' + (i === S.stage ? ' on' : '');
    }
    function markChips() {
      var kids = chipsEl.children, i;
      for (i = 0; i < kids.length; i++) kids[i].className = 'an-bond-chip' + (kids[i].getAttribute('data-sym') === S.el.sym ? ' on' : '');
    }
    function markPairs() {
      var kids = pairEl.children, i;
      for (i = 0; i < kids.length; i++) kids[i].className = 'an-bond-chip' + (kids[i].getAttribute('data-pair') === S.pair ? ' on' : '');
    }

    function updateInfo() {
      var e = S.el, i, o = outerOf(e), v = valOf(e);
      var keepCap = fsCapEl ? fsCapEl.textContent : '';
      infoEl.innerHTML = '';
      fsCapEl = h('div', 'an-bond-fscap', keepCap);
      infoEl.appendChild(fsCapEl);
      var body = h('div', 'an-bond-infobody');
      infoEl.appendChild(body);
      if (S.stage === 0) {
        var sh = h('div', 'an-bond-shells');
        for (i = 0; i < e.shells.length; i++) {
          var sp = h('span', 'an-bond-shell' + (i === e.shells.length - 1 ? ' outer' : ''));
          sp.appendChild(lat('b', '', letterOf(i)));
          sp.appendChild(document.createTextNode(' = ' + ar(e.shells[i])));
          sh.appendChild(sp);
        }
        infoEl.appendChild(sh);
        var line = h('div', '');
        line.appendChild(document.createTextNode('التوزيع الإلكتروني لـ ' + e.ar + ': '));
        body.appendChild(line);
        var l2 = h('div', '');
        l2.style.marginTop = '8px';
        l2.appendChild(document.createTextNode('المدار الأخير فيه ' + ar(o) + ' إلكترون ← '));
        l2.appendChild(lat('b', '', 'التكافؤ = ' + ar(v)));
        l2.appendChild(document.createTextNode(' — ' + (e.how === 'give' ? 'بيديهم بسهولة فبيبقى أيون موجب.' : (e.how === 'take' ? 'ناقصه كده فبياخدهم فبيبقى أيون سالب.' : 'وبيشاركهم مع عنصر تاني.'))));
        body.appendChild(l2);
        var l3 = h('div', '');
        l3.style.marginTop = '6px';
        l3.style.fontSize = '11.5px';
        l3.style.color = '#6c7c74';
        l3.textContent = 'القاعدة: التكافؤ = عدد إلكترونات المدار الأخير لو أقل من ٤، ولو أكتر من ٤ = ٨ ناقص العدد.';
        body.appendChild(l3);
      } else if (S.stage === 1) {
        body.appendChild(h('div', '', 'الصوديوم تكافؤه ١ وبيدي إلكترون، والكلور تكافؤه ١ وبياخده ← يتكون كلوريد الصوديوم '));
        body.lastChild.appendChild(lat('b', '', 'NaCl'));
        body.appendChild(h('div', '', 'الرابطة اللي بينتج عنها: رابطة أيونية (جذب بين أيون موجب وأيون سالب).'));
      } else if (S.stage === 2) {
        body.appendChild(h('div', '', 'المركب الأيوني بيتكوّن من أيون موجب (كاتيون) وأيون سالب (أنيون)، وبيرتبوا في شبكة بلورية.'));
        body.appendChild(h('div', '', 'الكتاب ص٩: «يتكون المركب الأيوني من جزأين: أيون موجب وأيون سالب».'));
      } else if (S.stage === 3) {
        var c = COV[S.pair] || COV.Cl;
        body.appendChild(h('div', '', 'في الرابطة التساهمية مفيش إلكترون بيسيب ذرته: الذرتين بيتشاركوا إلكترونات في منطقة مشتركة.'));
        body.appendChild(h('div', '', 'مثال: ' + c.ar + ' — كل ذرة ناقصها ' + ar(c.sym === 'H' ? 1 : 8 - c.shells[c.shells.length - 1]) + ' إلكترون، والذرتين بيتشاركوا بدل ما حد ياخد من التاني.'));
      } else {
        body.appendChild(h('div', '', 'الخارصين حل محل النحاس في المحلول: '));
        body.lastChild.appendChild(lat('b', '', 'Zn + CuSO₄ → ZnSO₄ + Cu'));
        body.appendChild(h('div', '', 'الخارصين بيدي إلكترونين (تكافؤه ٢)، والنحاس بياخدهم، فالمحلول الأزرق بيبقى عديم اللون والنحاس بيترسب بني محمر.'));
        body.appendChild(h('div', '', 'الكتاب ص٨.'));
      }
    }

    /* ------------------------------ اللمس -------------------------------- */
    function toLocal(ev) {
      var r = cv.getBoundingClientRect();
      var p = (ev.touches && ev.touches[0]) ? ev.touches[0] : ev;
      return { x: p.clientX - r.left, y: p.clientY - r.top };
    }
    function onTap(ev) {
      var p = toLocal(ev), best = null, i, d;
      if (cv.clientWidth > 0 && Math.abs(cv.clientWidth - W) > 1) {
        p.x = p.x * (W / cv.clientWidth);
        p.y = p.y * (H / cv.clientHeight);
      }
      var cam = S.cam || { x: W / 2, y: H / 2, z: 1 };
      var wx = (p.x - W / 2) / cam.z + cam.x, wy = (p.y - H / 2) / cam.z + cam.y;
      for (i = 0; i < hits.length; i++) {
        d = Math.hypot(wx - hits[i].x, wy - hits[i].y);
        if (d <= hits[i].r && (!best || d < best.d)) best = { hit: hits[i], d: d };
      }
      if (!best) { tipEl.className = 'an-bond-tip'; return; }
      tipEl.textContent = best.hit.info;
      tipEl.className = 'an-bond-tip on';
      var tx = clamp(p.x - 100, 4, Math.max(4, W - 208));
      var ty = clamp(p.y - 70, 4, Math.max(4, H - 70));
      tipEl.style.left = tx + 'px';
      tipEl.style.top = ty + 'px';
    }
    cv.addEventListener('click', onTap);

    /* ------------------------ التوقف عن الرسم ---------------------------- */
    function onVis() {
      visible = !document.hidden;
      if (visible && S.running && !S.reduced) { last = 0; startLoop(); if (auOn) resumeAudio(); paint(); }
      else if (!visible && au) { try { au.pause(); } catch (e) {} }
    }
    document.addEventListener('visibilitychange', onVis);

    var io = null;
    if (window.IntersectionObserver) {
      io = new IntersectionObserver(function (entries) {
        for (var i = 0; i < entries.length; i++) visible = entries[i].isIntersecting;
        if (visible && S.running && !S.reduced) { last = 0; startLoop(); if (auOn) resumeAudio(); }
        else { stopLoop(); if (!visible && au) { try { au.pause(); } catch (e) {} } }
        if (visible) paint();
      }, { threshold: 0.05 });
      io.observe(wrap);
    }

    var ro = null;
    if (window.ResizeObserver) {
      ro = new ResizeObserver(function () { fit(); });
      ro.observe(wrap);
    } else {
      window.addEventListener('resize', fit);
    }

    var onMq = function () {
      S.reduced = !!(mq && mq.matches);
      if (S.reduced) { stopLoop(); setStage(S.stage, false); }
      else { S.running = true; startLoop(); }
    };
    if (mq) {
      if (mq.addEventListener) mq.addEventListener('change', onMq);
      else if (mq.addListener) mq.addListener(onMq);
    }

    /* ------------------------------- البدء ------------------------------- */
    fit();
    setStage(0, false);
    if (!S.reduced) startLoop();

    /* واجهة للاختبار والدمج فقط */
    this.setStage = function (i) { setStage(i, false); };
    this.play = function () { S.running = true; btnPlay.textContent = 'وقّف الحركة'; startLoop(); };
    this.pause = function () { S.running = false; btnPlay.textContent = 'كمّل الحركة'; stopLoop(); };
    this.seek = function (t) { S.t = t; lastCap = ''; paint(); };
    this.el = function (s) { S.el = bySym(s); S.t = 0; markChips(); updateInfo(); paint(); };
    this.pair = function (k) { S.pair = k; S.t = 0; markPairs(); updateInfo(); paint(); };
    this.state = function () { return { stage: S.stage, t: S.t, el: S.el.sym, pair: S.pair, reduced: S.reduced, running: S.running }; };
    this.root = root;
    this.ownsCanvas = true;
    this.setFullscreen = function (w, h) { forced = (w && h) ? { w: Math.round(w), h: Math.round(h) } : null; fit(); };
    this.setAudioBase = function (b) { auBase = b; };
    this.metrics = function () { return fsMetrics; };
    this.audioOn = function () { return auOn && !!au; };
    this.restart = function () { setStage(0, true); };
    this.destroy = function () {
      stopLoop();
      stopAudio();
      root.removeEventListener('click', onFirstGesture);
      root.removeEventListener('touchstart', onFirstGesture);
      for (var li = LIVE.length - 1; li >= 0; li--) if (LIVE[li] === api) LIVE.splice(li, 1);
      document.removeEventListener('visibilitychange', onVis);
      if (io) io.disconnect();
      if (ro) ro.disconnect();
      if (mq) {
        if (mq.removeEventListener) mq.removeEventListener('change', onMq);
        else if (mq.removeListener) mq.removeListener(onMq);
      }
      root.innerHTML = '';
    };
  }

  /* ------------------------------ التسجيل ------------------------------- */
  var LIVE = [];
  function broadcastFs(detail, isResize) {
    for (var i = 0; i < LIVE.length; i++) {
      try { LIVE[i].fs(detail, isResize); } catch (e) {}
    }
  }
  document.addEventListener('azhar:fullscreen', function (e) { broadcastFs(e.detail, false); }, true);
  window.addEventListener('azhar:fullscreen', function (e) { broadcastFs(e.detail, false); }, true);
  document.addEventListener('azhar:resize', function (e) { broadcastFs(e.detail, true); }, true);
  window.addEventListener('azhar:resize', function (e) { broadcastFs(e.detail, true); }, true);
  window.addEventListener('resize', function () { broadcastFs(null, true); }, true);

  API.mount = function (root, opts) { return new Inst(root, opts); };
  API.version = '2.3.0';
  API.audioBase = 'assets/audio/bond/';
  API.resizesOwnCanvas = true;
  API.stages = STAGES;
  API.elements = ELEMENTS;
  API.valOf = valOf;
  var LAB = { id: ID, title: 'التكافؤ والأيونات والروابط', mount: API.mount };
  NS.anims[ID] = LAB;
  NS.labs['bond-anim'] = LAB;
  NS.labs[ID] = LAB;

  function auto() {
    var sel = '[data-science-anim="' + ID + '"],[data-bond-anim],[data-science-lab="bond-anim"]';
    var nodes = document.querySelectorAll(sel);
    for (var i = 0; i < nodes.length; i++) {
      if (!nodes[i].getAttribute('data-an-bond-done')) {
        nodes[i].setAttribute('data-an-bond-done', '1');
        API.mount(nodes[i]);
      }
    }
  }
  API.scan = auto;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto);
  else auto();
  if (window.MutationObserver && document.body) {
    new MutationObserver(function (muts) {
      for (var i = 0; i < muts.length; i++) {
        var add = muts[i].addedNodes || [];
        for (var j = 0; j < add.length; j++) {
          var n = add[j];
          if (n.nodeType === 1 && n.getAttribute) {
            if (n.getAttribute('data-science-anim') === ID || n.hasAttribute('data-bond-anim') || n.getAttribute('data-science-lab') === 'bond-anim') auto();
            else if (n.querySelector && n.querySelector('[data-science-anim="' + ID + '"],[data-science-lab="bond-anim"]')) auto();
          }
        }
      }
    }).observe(document.body, { childList: true, subtree: true });
  }
})();
