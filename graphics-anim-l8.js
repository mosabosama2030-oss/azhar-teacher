/* graphics-anim-l8.js — أنيميشن درس «الانتخاب الطبيعي والصناعي» (science:2:1)
   العلوم — الثالث الإعدادي الأزهري — الترم الأول — الوحدة الثالثة — ص٧٥–٨٤
   أوفلاين تمامًا: صفر طلبات شبكة، مفيش خطوط ولا صور من الإنترنت.
   حركة بـtransform/opacity بس، مفيش filter: blur() — التوهّج بـradial-gradient.
   واجهة: ANIML8.mount(host,id,{static}) · play · pause · destroy · frame(id,t) · stepAt(id,n)
   لو ظهر ANIMU2 من كيت الوحدة قبلنا، بنسجّل نفس المشاهد فيه كـANIMU2.l8 */
(function (root) {
  'use strict';

  var VBW = 390, VBH = 700;

  /* ---------- helpers ---------- */
  function cl(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function seg(t, a, b) { return cl((t - a) / (b - a), 0, 1); }
  function eio(p) { return p * p * (3 - 2 * p); }
  function eob(p) { var q = p - 1; return 1 + 2.4 * q * q * q + 1.4 * q * q; }   /* easeOutBack */
  function eic(p) { return p * p * p; }
  function mix(a, b, p) { return a + (b - a) * p; }
  var ARD = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return ARD[+d]; }); }
  function rnd(seed) { var s = seed; return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }

  function BASE() {
    try {
      var cs = document.currentScript || (function () { var s = document.getElementsByTagName('script'); return s[s.length - 1]; })();
      if (cs && cs.src) return cs.src.replace(/[^\/]*$/, '');
    } catch (e) { }
    return '';
  }
  var B = BASE();
  var IMG = /assets\/$/.test(B) ? B + 'photos/' : B + 'assets/photos/';

  /* ---------- ثابت البناء: خلفية سينمائية + جزيئات + توهّج + فينييت ---------- */
  var DEFS = '<defs>' +
    '<linearGradient id="aBg" x1=".1" y1="0" x2=".9" y2="1"><stop offset="0" stop-color="#0a2f25"/><stop offset=".45" stop-color="#114a3b"/><stop offset="1" stop-color="#061c16"/></linearGradient>' +
    '<radialGradient id="aSpot" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ffffff" stop-opacity=".22"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="aGlowG" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".6"/><stop offset=".5" stop-color="#e8c15a" stop-opacity=".2"/><stop offset="1" stop-color="#e8c15a" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="aGlowE" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#7ff0c4" stop-opacity=".5"/><stop offset=".55" stop-color="#2f9a75" stop-opacity=".18"/><stop offset="1" stop-color="#2f9a75" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="aVig" cx="50%" cy="44%" r="62%"><stop offset=".42" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></radialGradient>' +
    '<linearGradient id="aCap" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#04140f" stop-opacity="0"/><stop offset="1" stop-color="#04140f" stop-opacity=".92"/></linearGradient>' +
    '<linearGradient id="aFade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a2f25" stop-opacity="0"/><stop offset="1" stop-color="#0a2f25" stop-opacity=".85"/></linearGradient>' +
    '<linearGradient id="aGold" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9ff0cd"/><stop offset=".6" stop-color="#ffe9a8"/><stop offset="1" stop-color="#e8c15a"/></linearGradient>' +
    '<radialGradient id="aDotG" cx="34%" cy="30%" r="70%"><stop offset="0" stop-color="#fff3c4"/><stop offset=".6" stop-color="#e8c15a"/><stop offset="1" stop-color="#b8912f"/></radialGradient>' +
    '<radialGradient id="aDotE" cx="34%" cy="30%" r="70%"><stop offset="0" stop-color="#c9ffe6"/><stop offset=".6" stop-color="#4fc79b"/><stop offset="1" stop-color="#1d6b52"/></radialGradient>' +
    '<radialGradient id="aDotL" cx="34%" cy="30%" r="70%"><stop offset="0" stop-color="#ffffff"/><stop offset=".65" stop-color="#e8efe9"/><stop offset="1" stop-color="#a9b8b0"/></radialGradient>' +
    '<radialGradient id="aDotK" cx="34%" cy="30%" r="70%"><stop offset="0" stop-color="#6b6b6b"/><stop offset=".6" stop-color="#2b2b2b"/><stop offset="1" stop-color="#111"/></radialGradient>' +
    '</defs>';

  var CSS = '<style>' +
    '.an-sel-stage{position:relative;width:100%;height:100%;overflow:hidden;background:#0a2f25}' +
    '.an-sel-stage svg{display:block;width:100%;height:100%;direction:ltr}' +
    '.an-sel-stage text{font-family:\'Noto Sans Arabic\',Cairo,\'Segoe UI\',Tahoma,Arial,sans-serif}' +
    '.an-sel-stage .t1{font-size:15px;font-weight:700;fill:#ffe9a8}' +
    '.an-sel-stage .t2{font-size:11px;font-weight:600;fill:#dff3e9}' +
    '.an-sel-stage .t3{font-size:9.5px;font-weight:500;fill:#a9c6b8}' +
    '.an-sel-stage .t4{font-size:8.5px;font-weight:500;fill:#8fb3a4}' +
    '.an-sel-stage .num{font-size:20px;font-weight:700;fill:#07231b;direction:ltr}' +
    '.an-sel-stage .cap{font-size:12.5px;font-weight:600;fill:#eaf4ef}' +
    '.an-sel-stage .lbl{font-size:9px;font-weight:700;fill:#07231b}' +
    '.an-sel-stage .anim,.an-sel-stage .anim *{will-change:transform,opacity}' +
    '.an-sel-stage .an-bar{position:absolute;left:0;right:0;bottom:0;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 10px;background:rgba(4,20,15,.72);border-top:1px solid rgba(232,193,90,.28);font:600 11px \'Noto Sans Arabic\',Tahoma,sans-serif;color:#cfe6da;direction:rtl}' +
    '.an-sel-stage .an-step{flex:1}' +
    '.an-sel-stage .an-btn{border:1px solid rgba(232,193,90,.55);background:rgba(232,193,90,.14);color:#ffe9a8;border-radius:999px;padding:5px 12px;font:700 11px \'Noto Sans Arabic\',Tahoma,sans-serif;cursor:pointer}' +
    '.an-sel-stage .an-btn:active{transform:scale(.96)}' +
    '@media (prefers-reduced-motion: reduce){.an-sel-stage .anim,.an-sel-stage .anim *{transition:none!important}}' +
    '</style>';

  /* جزيئات: ٣ طبقات بارالاكس */
  var P = (function () {
    var r = rnd(20270101), a = [];
    for (var i = 0; i < 36; i++) {
      a.push({ x: r() * VBW, y: r() * VBH, rad: 1.1 + r() * 2.6, layer: i % 3, op: .18 + r() * .45 });
    }
    return a;
  })();

  function particles() {
    var s = '';
    for (var i = 0; i < P.length; i++) {
      var p = P[i];
      s += '<circle class="an-sel-p an-sel-p' + p.layer + '" cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) +
        '" r="' + p.rad.toFixed(1) + '" fill="#bff0d9" opacity="' + p.op.toFixed(2) + '"/>';
    }
    return s;
  }

  /* بناء الهيكل الثابت لأي مشهد */
  function scaffold(o) {
    return CSS +
      '<svg viewBox="0 0 ' + VBW + ' ' + VBH + '" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" class="anim">' +
      DEFS +
      '<rect width="' + VBW + '" height="' + VBH + '" fill="url(#aBg)"/>' +
      '<ellipse class="an-sel-spot" cx="195" cy="' + (o.spotY || 300) + '" rx="240" ry="330" fill="url(#aSpot)"/>' +
      '<g class="an-sel-particles">' + particles() + '</g>' +
      (o.layers || '') +
      '<g class="an-sel-cam">' + (o.body || '') + '</g>' +
      '<rect width="' + VBW + '" height="' + VBH + '" fill="url(#aVig)" pointer-events="none"/>' +
      '<rect x="0" y="' + (o.bandY || 600) + '" width="' + VBW + '" height="' + (VBH - (o.bandY || 600)) + '" fill="url(#aCap)" pointer-events="none"/>' +
      '<text class="t1" x="195" y="46" text-anchor="middle">' + (o.title || '') + '</text>' +
      '<text class="t2" x="195" y="66" text-anchor="middle" opacity=".85">' + (o.sub || '') + '</text>' +
      '<text class="cap an-sel-capt" x="195" y="' + (o.capY || 634) + '" text-anchor="middle"></text>' +
      '</svg>';
  }

  /* تحديث مشترك: جزيئات + كاميرا + كابشن */
  function baseUpdate(svg, t, cam) {
    var ps = svg.querySelectorAll('.an-sel-p');
    for (var i = 0; i < ps.length; i++) {
      var l = i % 3, sp = (l + 1) * 7;
      var dy = Math.sin((t * 6.283 + i) * .9) * sp * .5 - t * sp * 3.2;
      var dx = Math.cos((t * 6.283 + i * 1.7)) * sp * .4;
      ps[i].setAttribute('transform', 'translate(' + dx.toFixed(2) + ',' + dy.toFixed(2) + ')');
    }
    var c = svg.querySelector('.an-sel-cam');
    if (c && cam) c.setAttribute('transform', 'translate(' + cam.x.toFixed(2) + ',' + cam.y.toFixed(2) + ') scale(' + cam.s.toFixed(4) + ')');
  }

  function wrap2(txt, maxChars) {
    var words = String(txt).split(/\s+/), lines = [], cur = '';
    for (var i = 0; i < words.length; i++) {
      var nx = cur ? cur + ' ' + words[i] : words[i];
      if (nx.length > maxChars && cur) { lines.push(cur); cur = words[i]; }
      else cur = nx;
    }
    if (cur) lines.push(cur);
    if (lines.length > 2) {
      var mid = Math.ceil(lines.length / 2);
      lines = [lines.slice(0, mid).join(' '), lines.slice(mid).join(' ')];
    }
    return lines;
  }
  function setCaption(svg, txt) {
    var el = svg.querySelector('.an-sel-capt');
    if (!el) return;
    if (el.__last === txt) return;
    el.__last = txt;
    var y = +(el.getAttribute('y') || 634);
    var lines = wrap2(txt, 40);
    var out = '';
    if (lines.length === 1) out = '<tspan x="195" y="' + y + '">' + lines[0] + '</tspan>';
    else out = '<tspan x="195" y="' + (y - 9) + '">' + lines[0] + '</tspan><tspan x="195" y="' + (y + 9) + '">' + lines[1] + '</tspan>';
    el.innerHTML = out;
  }
  function setStep(svg, scene, t, spans) {
    var list = scene.beats && scene.beats.length ? scene.beats : scene.steps;
    var i = 0;
    for (var k = 0; k < spans.length; k++) if (t >= spans[k]) i = k;
    setCaption(svg, list[Math.min(i, list.length - 1)]);
  }

  function tf(el, x, y, s, r, o) {
    if (!el) return;
    el.setAttribute('transform', 'translate(' + x.toFixed(2) + ',' + y.toFixed(2) + ') rotate(' + (r || 0).toFixed(2) + ') scale(' + (s == null ? 1 : s).toFixed(4) + ')');
    if (o != null) el.setAttribute('opacity', o.toFixed(3));
  }

  /* عدّاد: رقم بيعد + حلقة بتلف */
  function counter(g, val, p, fmt) {
    if (!g) return;
    var ring = g.querySelector('.an-sel-ring');
    if (ring) ring.setAttribute('transform', 'rotate(' + (p * 300).toFixed(1) + ')');
    var tx = g.querySelector('.an-sel-num');
    if (tx) tx.textContent = fmt ? fmt(val) : String(Math.round(val));
    var pop = 1 + .22 * (1 - eob(cl(p, 0, 1)));
    g.setAttribute('transform', 'scale(' + pop.toFixed(3) + ')');
  }

  root.ANIML8 = root.ANIML8 || {};
  root.ANIML8._core = { VBW: VBW, VBH: VBH, cl: cl, seg: seg, eio: eio, eob: eob, eic: eic, mix: mix, scaffold: scaffold, baseUpdate: baseUpdate, setStep: setStep, setCaption: setCaption, wrap2: wrap2, tf: tf, counter: counter, ar: ar, B: B, IMG: IMG };
  root.ANIML8.SCENES = root.ANIML8.SCENES || {};

/* ===================== مشهد ١: الزرافة — الانتخاب الطبيعي ===================== */
(function (A) {
  var C = A._core, S = A.SCENES, cl = C.cl, seg = C.seg, eob = C.eob, eio = C.eio, tf = C.tf;
  S['an-sel-gir'] = {
    title: 'الانتخاب الطبيعي — الزرافة',
    sub: 'تهيئة الدرس — ص٧٥',
    steps: ['في نفس الجماعة: رقاب قصيرة وطويلة',
            'البيئة: أشجار عالية والغذاء فوق',
            'الأطول رقبة بتوصل للغذاء فتعيش وتتكاثر',
            'الصفة بتزيد في الأجيال اللي بعدها'],
        beats: [
      "بص معايا على الزرافتين دول — إيه الفرق بينهم في طول الرقبة؟",
      "البيئة فيها شجر عالي، والغذاء اللي بيتاكل فوق خالص.",
      "زي ما بتطاول على رف عالي: اللي رقبته أطول يوصل ويعيش ويتكاثر.",
      "وبعد أجيال الصفة دي بتزيد في الجماعة، وده اسمه انتخاب طبيعي."
    ],
spans: [0, .28, .52, .76],
    html: function () {
      var b = [];
      b.push('<defs><clipPath id="aClipGir"><rect x="26" y="92" width="338" height="212" rx="14"/></clipPath></defs>');
      b.push('<rect x="26" y="92" width="338" height="212" rx="14" fill="#04140f" opacity=".7"/>');
      b.push('<image class="an-sel-girimg" href="' + C.IMG + 'l8gir.webp" x="26" y="92" width="338" height="212" preserveAspectRatio="xMidYMid slice" clip-path="url(#aClipGir)"/>');
      b.push('<rect x="26" y="92" width="338" height="212" rx="14" fill="none" stroke="rgba(232,193,90,.55)"/>');
      b.push('<rect x="26" y="250" width="338" height="54" fill="url(#aFade)"/>');
      b.push('<rect x="26" y="92" width="338" height="212" rx="14" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="6" opacity=".5"/>');
      var rows = ['تباين في طول الرقبة', 'أشجار عالية والغذاء فوق', 'الأصلح يعيش ويكاثر', 'الصفة تتوارث في الأجيال'];
      var sub = ['أفراد النوع مش زي بعض', 'نفس البيئة لكل الأفراد', 'والمفترسات بتاخد الضعيف', 'فنسبتها تزيد كل جيل'];
      for (var i = 0; i < rows.length; i++) {
        var y = 322 + i * 60;
        b.push('<g class="an-sel-row an-sel-row' + i + '" opacity="0">');
        b.push('<rect x="40" y="' + y + '" width="310" height="48" rx="12" fill="rgba(255,255,255,.07)" stroke="rgba(200,232,218,.24)"/>');
        b.push('<circle cx="330" cy="' + (y + 24) + '" r="14" fill="url(#' + (i === 2 ? 'aDotG' : 'aDotE') + ')"/>');
        b.push('<text x="330" y="' + (y + 28.5) + '" text-anchor="middle" style="font-size:11px;font-weight:700;fill:#07231b">' + (i + 1) + '</text>');
        b.push('<text class="t2" x="306" y="' + (y + 21) + '" text-anchor="end">' + rows[i] + '</text>');
        b.push('<text class="t4" x="306" y="' + (y + 36) + '" text-anchor="end">' + sub[i] + '</text>');
        b.push('</g>');
      }
      /* شريحة الأجيال */
      b.push('<g class="an-sel-genchip" opacity="0">');
      b.push('<rect x="118" y="568" width="154" height="30" rx="15" fill="rgba(255,233,168,.12)" stroke="rgba(232,193,90,.55)"/>');
      b.push('<circle class="an-sel-ring" cx="150" cy="583" r="10" fill="none" stroke="#ffe9a8" stroke-width="1.4" stroke-dasharray="5 4"/>');
      b.push('<text class="an-sel-num" x="150" y="587" text-anchor="middle" style="font-size:11px;font-weight:700;fill:#ffe9a8">١</text>');
      b.push('<text class="t3" x="258" y="587" text-anchor="end" style="fill:#ffe9a8">جيل بعد جيل</text>');
      b.push('</g>');
      b.push('<g class="an-sel-flash" opacity="0"><circle cx="195" cy="198" r="150" fill="url(#aGlowG)"/></g>');
      return C.scaffold({ title: this.title, sub: this.sub, steps: this.steps, spotY: 198, body: b.join('') });
    },
    update: function (svg, t) {
      var img = svg.querySelector('.an-sel-girimg');
      var p = eio(seg(t, 0, .42));
      if (img) img.setAttribute('transform', 'translate(195,198) scale(' + (1 + .16 * p).toFixed(4) + ') translate(-195,-198)');
      var rows = svg.querySelectorAll('.an-sel-row');
      var starts = [.02, .30, .54, .78];
      for (var i = 0; i < rows.length; i++) {
        var q = seg(t, starts[i] - .16, starts[i]);
        tf(rows[i], 40 * (1 - eob(q)), 0, 1, 0, q);
      }
      var fl = svg.querySelector('.an-sel-flash');
      if (fl) fl.setAttribute('opacity', (.7 * Math.sin(cl(seg(t, .5, .64), 0, 1) * Math.PI)).toFixed(3));
      var gc = svg.querySelector('.an-sel-genchip');
      if (gc) {
        var q2 = seg(t, .1, .24);
        gc.setAttribute('opacity', q2.toFixed(2));
        var g = 1 + Math.round(4 * seg(t, .1, .95));
        var nt = gc.querySelector('.an-sel-num');
        if (nt && nt.textContent !== String(g)) nt.textContent = String(g);
        var ring = gc.querySelector('.an-sel-ring');
        if (ring) ring.setAttribute('transform', 'rotate(' + (t * 240).toFixed(1) + ' 150 583)');
      }
      C.baseUpdate(svg, t, { x: 0, y: 0, s: 1 });
      C.setStep(svg, this, t, this.spans);
    }
  };
})(window.ANIML8);

/* ===================== مشهد ٢: فراشات الثورة الصناعية ===================== */
(function (A) {
  var C = A._core, S = A.SCENES, cl = C.cl, seg = C.seg, eob = C.eob, eio = C.eio, tf = C.tf;
  /* ٣٠ فراشة: ٢٧ فاتحة و٣ داكنة (٩٠٪ / ١٠٪ زي الكتاب) */
  var MPOS = [], LIGHT_N = 27, EATEN_SLOTS = [4, 7, 10, 13, 16, 19, 22, 25, 28], SPAWN = 9, _r, _c;
  for (_r = 0; _r < 5; _r++) for (_c = 0; _c < 6; _c++) MPOS.push([60 + _c * 54 + (_r % 2 ? 8 : 0), 242 + _r * 66]);
  function moth(x, y, light, k, cls) {
    var g = 'aDot' + (light ? 'L' : 'K');
    return '<g class="' + (cls || 'an-sel-moth') + ' an-sel-m' + k + '" opacity="0">' +
      '<path d="M0,2 C-5,-8 -15,-11 -17.5,-4 C-19.5,2.5 -9,7 0,5.2 C9,7 19.5,2.5 17.5,-4 C15,-11 5,-8 0,2 Z" fill="url(#' + g + ')" stroke="rgba(6,20,16,.55)" stroke-width=".9"/>' +
      '<path d="M0,1.5 v7" stroke="#5b6d62" stroke-width="1.6" stroke-linecap="round"/>' +
      '<path d="M0,-1 l-4.4,-5.4 M0,-1 l4.4,-5.4" stroke="#5b6d62" stroke-width="1" fill="none" stroke-linecap="round"/>' +
      '</g>';
  }
  S['an-sel-moth'] = {
    title: 'فراشات الثورة الصناعية',
    sub: 'شكل (٥) — ص٨٠',
    steps: ['جذوع فاتحة — الفراشة الفاتحة مستخبية',
            'الدخان سوّد الجذوع',
            'الفاتحة بقت ظاهرة فالمفترسات بتاخدها',
            'الداكنة بقت مستخبية ونسبتها زادت'],
        beats: [
      "قبل الثورة الصناعية، الجذوع كانت فاتحة، فالفراشة الفاتحة كانت مستخبية. شايف ليه؟",
      "الدخان سوّد الجذوع، فبقيت الفراشة الفاتحة ظاهرة للمفترسات.",
      "المفترسات أكلت الفاتحة، والداكنة فضلت مستخبية على الجذع.",
      "فزاد عدد الفراشات الداكنة، وقلّ عدد الفاتحة مع الوقت."
    ],
spans: [0, .3, .52, .76],
    html: function () {
      var b = [], k;
      b.push('<defs><clipPath id="aClipMoth"><rect x="24" y="92" width="342" height="94" rx="12"/></clipPath></defs>');
      b.push('<image class="an-sel-mimgL" href="' + C.IMG + 'l8f05a.webp" x="24" y="92" width="342" height="94" preserveAspectRatio="xMidYMid slice" clip-path="url(#aClipMoth)" opacity="1"/>');
      b.push('<image class="an-sel-mimgD" href="' + C.IMG + 'l8f05b.webp" x="24" y="92" width="342" height="94" preserveAspectRatio="xMidYMid slice" clip-path="url(#aClipMoth)" opacity="0"/>');
      b.push('<rect x="24" y="92" width="342" height="94" rx="12" fill="none" stroke="rgba(232,193,90,.45)"/>');
      /* حقل الجذوع */
      b.push('<rect x="24" y="198" width="342" height="380" rx="14" fill="#22322b"/>');
      b.push('<g class="an-sel-bark">');
      for (var i = 0; i < 9; i++) {
        var x = 34 + i * 38;
        b.push('<rect x="' + x + '" y="198" width="' + (9 + (i % 3) * 7) + '" height="380" rx="6" fill="#2e4238" opacity="' + (.45 + (i % 4) * .13).toFixed(2) + '"/>');
        b.push('<rect x="' + (x + 2) + '" y="198" width="2" height="380" fill="#3a5247" opacity=".5"/>');
      }
      for (var j = 0; j < 26; j++) {
        var lx = 40 + (j * 53) % 320, ly = 214 + (j * 97) % 340;
        b.push('<circle cx="' + lx + '" cy="' + ly + '" r="' + (2 + (j % 3)) + '" fill="#cfe0d6" opacity=".22"/>');
      }
      b.push('</g>');
      b.push('<rect class="an-sel-light" x="24" y="198" width="342" height="380" rx="14" fill="#dbe6de" opacity=".38"/>');
      b.push('<rect x="24" y="198" width="342" height="380" rx="14" fill="none" stroke="rgba(200,232,218,.22)"/>');
      for (k = 0; k < MPOS.length; k++) b.push(moth(MPOS[k][0], MPOS[k][1], k >= MPOS.length - LIGHT_N, k));
      /* مواليد داكنة بتظهر مكان اللي اتاكل */
      for (var sp = 0; sp < SPAWN; sp++) {
        var es = MPOS[EATEN_SLOTS[sp]];
        b.push('<g class="an-sel-spawn an-sel-sp' + sp + '" opacity="0">' + moth(es[0], es[1], false, 200 + sp, 'an-sel-spw').replace('opacity="0"', 'opacity="1"') + '</g>');
      }
      /* عصفور */
      b.push('<g class="an-sel-bird" opacity="0">' +
        '<ellipse cx="0" cy="0" rx="9" ry="6" fill="#8a6a3c"/>' +
        '<path d="M-2,-2 L-18,-14 L-8,2 Z" fill="#a9814b"/><path d="M-2,2 L-16,12 L-6,-1 Z" fill="#77582f"/>' +
        '<circle cx="7" cy="-2" r="1.8" fill="#1d150e"/><path d="M9,-1 l5,1 l-5,1.6 z" fill="#e0a93a"/></g>');
      /* HUD */
      b.push('<rect x="200" y="590" width="152" height="40" rx="12" fill="rgba(4,20,15,.85)" stroke="rgba(238,244,240,.35)"/>');
      b.push('<text class="an-sel-numL" x="340" y="616" text-anchor="end" style="font-size:15px;font-weight:700;fill:#eef4f0">٢٧</text>');
      b.push('<text class="t4" x="214" y="616" text-anchor="start">فاتحة</text>');
      b.push('<rect x="38" y="590" width="152" height="40" rx="12" fill="rgba(4,20,15,.85)" stroke="rgba(159,240,205,.35)"/>');
      b.push('<text class="an-sel-numK" x="178" y="616" text-anchor="end" style="font-size:15px;font-weight:700;fill:#9ff0cd">٣</text>');
      b.push('<text class="t4" x="52" y="616" text-anchor="start">داكنة</text>');
      return C.scaffold({ title: this.title, sub: this.sub, steps: this.steps, spotY: 300, bandY: 640, capY: 672, body: b.join('') });
    },
    update: function (svg, t) {
      var ms = svg.querySelectorAll('.an-sel-moth');
      var lightAlive = 0, eatP = [];
      for (var k = 0; k < ms.length; k++) {
        var m = MPOS[k];
        var q = .6 + .4 * eio(seg(t, 0 + k * .004, .14 + k * .004));
        var alive = 1, ei = EATEN_SLOTS.indexOf(k);
        if (ei >= 0) { eatP[ei] = seg(t, .56 + ei * .028, .615 + ei * .028); alive = 1 - eatP[ei]; }
        if (k >= MPOS.length - LIGHT_N) lightAlive += alive;
        var drift = Math.sin((t * 6.283 + k) * 1.1) * 6;
        var s = eob(q);
        var ang = Math.sin(t * 6.283 + k) * 7;
        tf(ms[k], m[0] + drift * .7, m[1] + drift * .4, s, ang, cl(alive * q, 0, 1));
      }
      var sps = svg.querySelectorAll('.an-sel-spawn');
      for (var sp = 0; sp < sps.length; sp++) {
        /* الفراشة الداكنة بتحل مكان الفاتحة في نفس المكان: مجموع اللي في الحقل يفضل ٣٠ */
        var sq = eatP[sp] || 0;
        var mp = MPOS[EATEN_SLOTS[sp]];
        sps[sp].setAttribute('opacity', sq.toFixed(3));
        sps[sp].setAttribute('transform', 'translate(' + mp[0] + ',' + (mp[1] + (1 - sq) * 8).toFixed(2) + ')');
      }
      var dark = eio(seg(t, .34, .54));
      var imD = svg.querySelector('.an-sel-mimgD'), imL = svg.querySelector('.an-sel-mimgL');
      if (imD) imD.setAttribute('opacity', dark.toFixed(3));
      if (imL) imL.setAttribute('opacity', (1 - dark).toFixed(3));
      var lt = svg.querySelector('.an-sel-light');
      if (lt) lt.setAttribute('opacity', (.38 * (1 - dark)).toFixed(3));
      var bd = svg.querySelector('.an-sel-bird');
      if (bd) {
        var s1 = seg(t, .26, .40), s2 = seg(t, .50, .64);
        var ph = Math.max(s1 * (1 - seg(t, .40, .46)), s2 * (1 - seg(t, .64, .70)));
        var yy = 300 + 150 * Math.sin(cl(ph, 0, 1) * Math.PI);
        tf(bd, 170 + 60 * Math.sin(ph * 3.14), yy, 1.5 + .3 * Math.sin(ph * 3.14), 0, cl(ph * 2.4, 0, 1));
      }
      /* أعداد مش نسب: من نفس عدد الفراشات اللي على الشاشة */
      var nLight = Math.round(lightAlive), nDark = MPOS.length - nLight;
      var nL = svg.querySelector('.an-sel-numL'), nK = svg.querySelector('.an-sel-numK');
      if (nL) nL.textContent = C.ar(nLight);
      if (nK) nK.textContent = C.ar(nDark);
      C.baseUpdate(svg, t, { x: 0, y: 0, s: 1 });
      C.setStep(svg, this, t, this.spans);
    }
  };
})(window.ANIML8);

/* ===================== مشهد ٣: منحنى نمو الجماعة ===================== */
(function (A) {
  var C = A._core, S = A.SCENES, cl = C.cl, seg = C.seg, eob = C.eob, eio = C.eio, tf = C.tf;
  S['an-sel-pop'] = {
    title: 'نمو الجماعة الحيوية',
    sub: 'شكل (٢) — ص٧٧',
    steps: ['مرحلة التكيف: نمو بطيء في الأول',
            'مرحلة النمو الأسى: زيادة سريعة',
            'مرحلة تباطؤ النمو: الموارد بتقل',
            'مرحلة الثبات: عند السعة التحملية'],
        beats: [
      "في الأول العدد بيكبر بالراحة، والمرحلة دي اسمها مرحلة التكيف.",
      "لما الأكل والمية كتير، العدد يزيد بسرعة — ده النمو الأسى.",
      "بس الأكل بيقل والمنافسة بتزيد، فالنمو يتباطأ شوية بشوية.",
      "وفي الآخر العدد يستقر عند السعة التحملية للبيئة. فهمت الفكرة؟"
    ],
spans: [0, .3, .55, .8],
    html: function () {
      var b = [];
      b.push('<defs><clipPath id="aClipCurve"><rect class="an-sel-clip" x="52" y="116" width="0" height="444"/></clipPath></defs>');
      b.push('<rect x="44" y="116" width="312" height="440" rx="12" fill="rgba(255,255,255,.045)" stroke="rgba(200,232,218,.16)"/>');
      var names = ['التكيف', 'النمو الأسى', 'تباطؤ النمو', 'الثبات'];
      for (var i = 0; i < 4; i++) {
        var x0 = 44 + i * 78;
        if (i % 2 === 0) b.push('<rect x="' + x0 + '" y="116" width="78" height="440" fill="rgba(255,255,255,.032)"/>');
        if (i) b.push('<path d="M' + x0 + ',118 V554" stroke="rgba(200,232,218,.25)" stroke-width=".8" stroke-dasharray="3 3"/>');
        b.push('<text class="t4 an-sel-stg an-sel-stg' + i + '" x="' + (x0 + 39) + '" y="108" text-anchor="middle" opacity="0">' + names[i] + '</text>');
      }
      b.push('<path d="M52,556 H352" stroke="#bfe3d3" stroke-width="1.5"/><path d="M346,551 l7,5 l-7,5 z" fill="#bfe3d3"/>');
      b.push('<path d="M52,556 V124" stroke="#bfe3d3" stroke-width="1.5"/><path d="M47,131 l5,-8 l5,8 z" fill="#bfe3d3"/>');
      b.push('<text class="t4" x="200" y="574" text-anchor="middle">الزمن</text>');
      b.push('<text class="t4" x="26" y="336" text-anchor="middle" transform="rotate(-90 26 336)">عدد الأفراد / وحدة المساحة</text>');
      var curve = 'M56,548 C 100,546 122,534 148,504 C 182,464 206,420 234,392 C 268,356 310,344 350,340';
      b.push('<path d="' + curve + ' L350,556 L56,556 Z" fill="rgba(79,199,155,.22)" clip-path="url(#aClipCurve)"/>');
      b.push('<path class="an-sel-curve" d="' + curve + '" fill="none" stroke="url(#aGold)" stroke-width="10" stroke-linecap="round" opacity=".18" clip-path="url(#aClipCurve)"/>');
      b.push('<path class="an-sel-curve2" d="' + curve + '" fill="none" stroke="url(#aGold)" stroke-width="3" stroke-linecap="round" clip-path="url(#aClipCurve)"/>');
      b.push('<path class="an-sel-cap-line" d="M236,340 H350" stroke="#e8c15a" stroke-width="1" stroke-dasharray="4 3" opacity="0"/>');
      b.push('<g class="an-sel-capchip" opacity="0"><rect x="224" y="348" width="110" height="18" rx="9" fill="rgba(255,255,255,.1)" stroke="rgba(232,193,90,.5)"/><text class="lbl" x="279" y="360" text-anchor="middle" style="fill:#ffe9a8;font-size:8.4px">السعة التحملية</text></g>');
      b.push('<g class="an-sel-popcnt" transform="translate(300,470)">');
      b.push('<circle r="46" fill="url(#aGlowG)" opacity=".5"/>');
      b.push('<circle class="an-sel-ring" r="33" fill="none" stroke="#ffe9a8" stroke-width="2" stroke-dasharray="12 9" opacity=".85"/>');
      b.push('<circle r="29" fill="rgba(4,20,15,.85)" stroke="rgba(232,193,90,.55)"/>');
      b.push('<text class="an-sel-num" y="7" text-anchor="middle" style="font-size:19px;font-weight:700;fill:#ffe9a8">١</text>');
      b.push('</g>');
      b.push('<text class="t4" x="300" y="524" text-anchor="middle">أفراد</text>');
      return C.scaffold({ title: this.title, sub: this.sub, steps: this.steps, spotY: 330, body: b.join('') });
    },
    update: function (svg, t) {
      var p = eio(seg(t, .06, .72));
      var cl1 = svg.querySelector('.an-sel-clip');
      if (cl1) cl1.setAttribute('width', (300 * p).toFixed(1));
      var st = svg.querySelectorAll('.an-sel-stg');
      for (var i = 0; i < st.length; i++) {
        var q = seg(t, .1 + i * .2, .26 + i * .2);
        st[i].setAttribute('opacity', q.toFixed(3));
        st[i].setAttribute('transform', 'translate(0,' + ((1 - eob(q)) * 8).toFixed(2) + ')');
      }
      var cl2 = svg.querySelector('.an-sel-cap-line'), cc = svg.querySelector('.an-sel-capchip');
      var q2 = seg(t, .78, .92);
      if (cl2) cl2.setAttribute('opacity', q2.toFixed(2));
      if (cc) { cc.setAttribute('opacity', q2.toFixed(3)); cc.setAttribute('transform', 'translate(0,' + ((1 - eob(q2)) * 6).toFixed(2) + ')'); }
      var n = 1 + 99 * eio(seg(t, .1, .8));
      var nt = svg.querySelector('.an-sel-popcnt .an-sel-num');
      if (nt) nt.textContent = C.ar(Math.round(n));
      var ring = svg.querySelector('.an-sel-popcnt .an-sel-ring');
      if (ring) ring.setAttribute('transform', 'rotate(' + (t * 420).toFixed(1) + ')');
      var pop = 1 + .1 * (1 - eio(seg(t, .1, .3)));
      var g = svg.querySelector('.an-sel-popcnt');
      if (g) g.setAttribute('transform', 'translate(300,470) scale(' + pop.toFixed(3) + ')');
      var z = eio(seg(t, .8, 1));
      C.baseUpdate(svg, t, { x: -6 * z, y: 18 * z, s: 1 + .05 * z });
      C.setStep(svg, this, t, this.spans);
    }
  };
})(window.ANIML8);

/* ===================== مشهد ٤: الأسرع بيفضل (أرقام ص٨٠) ===================== */
(function (A) {
  var C = A._core, S = A.SCENES, cl = C.cl, seg = C.seg, eob = C.eob, eio = C.eio, tf = C.tf;
  S['an-sel-rab'] = {
    title: 'الأسرع بيفضل — أرقام الدرس',
    sub: 'شكل (٦) — ص٨٠',
    steps: ['١٠٠ أرنب: ٦٠ سريع و٤٠ بطيء',
            'المفترسات بتاخد الأبطأ',
            'فضل ٦٠ أرنب: ٥٠ سريع و١٠ بطيء',
            'نسبة السريع بقت ٨٣٪'],
        beats: [
      "مية أرنب، ستين سريع وأربعين بطيء.",
      "المفترسات بتاخد الأرانب البطيئة، ففضل ستين أرنب بس.",
      "من الستين دول، خمسين سريع وعشرة بس بطيء.",
      "يعني نسبة السريع بقت تلاتة وتتمانين في المية، والبطيء سبعتاشر."
    ],
spans: [0, .228, .500, .733],
    html: function () {
      var b = [], i;
      b.push('<g transform="translate(300,120)"><circle r="30" fill="url(#aGlowG)" opacity=".5"/>');
      b.push('<circle class="an-sel-ring" r="22" fill="none" stroke="#ffe9a8" stroke-width="2" stroke-dasharray="9 7" opacity=".85"/>');
      b.push('<circle r="19" fill="rgba(4,20,15,.85)" stroke="rgba(232,193,90,.55)"/>');
      b.push('<text class="an-sel-num" y="5" text-anchor="middle" style="font-size:14px;font-weight:700;fill:#ffe9a8">١٠٠</text></g>');
      b.push('<text class="t4" x="300" y="160" text-anchor="middle">قبل الافتراس</text>');
      b.push('<g transform="translate(90,120)"><circle r="30" fill="url(#aGlowE)" opacity=".5"/>');
      b.push('<circle class="an-sel-ring2" r="22" fill="none" stroke="#9ff0cd" stroke-width="2" stroke-dasharray="9 7" opacity=".85"/>');
      b.push('<circle r="19" fill="rgba(4,20,15,.85)" stroke="rgba(159,240,205,.55)"/>');
      b.push('<text class="an-sel-num2" y="5" text-anchor="middle" style="font-size:14px;font-weight:700;fill:#9ff0cd">١٠٠</text></g>');
      b.push('<text class="t4" x="90" y="160" text-anchor="middle">بعد الافتراس</text>');
      b.push('<rect x="44" y="176" width="302" height="330" rx="14" fill="rgba(255,255,255,.04)" stroke="rgba(200,232,218,.16)"/>');
      for (i = 0; i < 100; i++) {
        var col = i % 10, row = Math.floor(i / 10);
        var x = 64 + col * 30, y = 202 + row * 31;
        var fast = i < 60;
        b.push('<circle class="an-sel-r" cx="' + x + '" cy="' + y + '" r="7" fill="url(#' + (fast ? 'aDotG' : 'aDotK') + ')" opacity="0"/>');
      }
      b.push('<rect class="an-sel-sweep" x="44" y="176" width="302" height="6" fill="url(#aGlowG)" opacity="0"/>');
      b.push('<text class="t4 an-sel-rab3" x="195" y="522" text-anchor="middle" opacity="0" style="fill:#ffe9a8;font-size:11px">٥٠ سريع · ١٠ بطيء</text>');
      /* شرايط */
      b.push('<text class="t4 an-sel-pctG" x="338" y="530" text-anchor="end" opacity="0">٦٠٪</text>');
      b.push('<rect x="44" y="536" width="304" height="18" rx="9" fill="rgba(0,0,0,.45)"/>');
      b.push('<rect class="an-sel-barG" x="44" y="536" width="0" height="18" rx="9" fill="url(#aDotG)"/>');
      b.push('<rect x="44" y="536" width="304" height="18" rx="9" fill="none" stroke="rgba(255,255,255,.16)"/>');
      b.push('<text class="t4" x="60" y="549" text-anchor="start" style="fill:#07231b">سريع</text>');
      b.push('<text class="t4 an-sel-pctK" x="338" y="572" text-anchor="end" opacity="0">٤٠٪</text>');
      b.push('<rect x="44" y="578" width="304" height="18" rx="9" fill="rgba(0,0,0,.45)"/>');
      b.push('<rect class="an-sel-barK" x="44" y="578" width="122" height="18" rx="9" fill="url(#aDotK)"/>');
      b.push('<rect x="44" y="578" width="304" height="18" rx="9" fill="none" stroke="rgba(255,255,255,.16)"/>');
      b.push('<text class="t4" x="60" y="591" text-anchor="start" style="fill:#dff3e9">بطيء</text>');
      return C.scaffold({ title: this.title, sub: this.sub, steps: this.steps, spotY: 300, body: b.join('') });
    },
    update: function (svg, t) {
      var rlist = svg.querySelectorAll('.an-sel-r');
      for (var i = 0; i < rlist.length; i++) {
        var el = rlist[i];
        var q = seg(t, .02 + i * .0022, .16 + i * .0022);
        var fast = i < 60;
        var gone = fast ? ((i >= 20 && i < 30) ? seg(t, .34, .5) : 0) : (i >= 70 ? seg(t, .34, .5) : 0);
        var op = q * (1 - gone);
        el.setAttribute('opacity', op.toFixed(3));
        var s = eob(q) * (1 + .12 * Math.sin(gone * 3.14));
        var cx = el.getAttribute('cx'), cy = el.getAttribute('cy');
        el.setAttribute('transform', 'translate(' + cx + ',' + cy + ') scale(' + s.toFixed(3) + ') translate(' + (-cx) + ',' + (-cy) + ')');
      }
      var sw = svg.querySelector('.an-sel-sweep');
      if (sw) {
        var sp = seg(t, .3, .52);
        sw.setAttribute('opacity', (sp > 0 && sp < 1 ? .9 : 0).toFixed(2));
        sw.setAttribute('y', (176 + 330 * sp).toFixed(1));
      }
      var lp = eio(seg(t, .36, .6));
      var n2 = svg.querySelector('.an-sel-num2');
      if (n2) n2.textContent = C.ar(Math.round(100 - 40 * lp));
      var r3 = svg.querySelector('.an-sel-rab3');
      if (r3) {
        var q4 = seg(t, .58, .7);
        r3.setAttribute('opacity', q4.toFixed(2));
        r3.setAttribute('transform', 'translate(0,' + ((1 - eob(q4)) * 5).toFixed(2) + ')');
      }
      var r1 = svg.querySelector('.an-sel-ring'), r2 = svg.querySelector('.an-sel-ring2');
      if (r1) r1.setAttribute('transform', 'rotate(' + (t * 260).toFixed(1) + ')');
      if (r2) r2.setAttribute('transform', 'rotate(' + (-t * 260).toFixed(1) + ')');
      var g = .60 + .2333 * eio(seg(t, .54, .72)), k = 1 - g;
      var bg = svg.querySelector('.an-sel-barG'), bk = svg.querySelector('.an-sel-barK');
      if (bg) bg.setAttribute('width', (304 * g).toFixed(1));
      if (bk) bk.setAttribute('width', (304 * k).toFixed(1));
      var pg = svg.querySelector('.an-sel-pctG'), pk = svg.querySelector('.an-sel-pctK');
      var q3 = seg(t, .72, .80);
      var pG = Math.round(g * 100), pK = 100 - pG;
      if (pg) { pg.setAttribute('opacity', q3.toFixed(2)); pg.textContent = C.ar(pG) + '٪'; }
      if (pk) { pk.setAttribute('opacity', q3.toFixed(2)); pk.textContent = C.ar(pK) + '٪'; }
      C.baseUpdate(svg, t, { x: 0, y: 0, s: 1 });
      C.setStep(svg, this, t, this.spans);
    }
  };
})(window.ANIML8);

/* ===================== مشهد ٥: النمو الأسى ===================== */
(function (A) {
  var C = A._core, S = A.SCENES, cl = C.cl, seg = C.seg, eob = C.eob, eio = C.eio, tf = C.tf;
  S['an-sel-expo'] = {
    title: 'النمو الأسى',
    sub: 'شكل (٣) — ص٧٧',
    steps: ['جيل ١: فردين', 'جيل ٢: ٤ أفراد', 'جيل ٣: ٨ أفراد', 'جيل ٤: ١٦ فرد — وهكذا'],
        beats: [
      "لو مفيش حاجة توقف النمو، العدد بيتضاعف كل جيل.",
      "فردين يبقوا أربعة، والأربعة يبقوا تمانية، والتمانينة ستاشر.",
      "زي الأرنب لما يخلف: كل جيل بيضاعف اللي قبله.",
      "بس ده ما يستمرش، لأن موارد البيئة محدودة."
    ],
spans: [0, .26, .5, .74],
    html: function () {
      var b = [], counts = [2, 4, 8, 16], labs = ['2¹', '2²', '2³', '2⁴'], nums = ['٢', '٤', '٨', '١٦'], i, j;
      for (i = 0; i < 4; i++) {
        var y = 150 + i * 112;
        b.push('<rect x="36" y="' + (y - 44) + '" width="318" height="100" rx="14" fill="rgba(255,255,255,.045)" stroke="rgba(200,232,218,.16)"/>');
        b.push('<g class="an-sel-elab' + i + '" opacity="0">');
        b.push('<text class="t4" x="340" y="' + (y - 22) + '" text-anchor="end">جيل ' + (i + 1) + '</text>');
        b.push('<text class="t2" x="340" y="' + (y + 30) + '" text-anchor="end" style="direction:ltr;unicode-bidi:isolate">' + labs[i] + ' = ' + nums[i] + '</text>');
        b.push('</g>');
        for (j = 0; j < counts[i]; j++) {
          var per = counts[i] <= 4 ? 4 : 8;
          var cx = 70 + (j % per) * 27, cy = y - 14 + Math.floor(j / per) * 30;
          b.push('<circle class="an-sel-e an-sel-e' + i + '" cx="' + cx + '" cy="' + cy + '" r="8.4" fill="url(#aDotE)" opacity="0"/>');
        }
        if (i < 3) b.push('<path class="an-sel-arrow an-sel-arrow' + i + '" d="M195,' + (y + 58) + ' V' + (y + 64) + '" stroke="#e8c15a" stroke-width="1.6" stroke-dasharray="4 3" opacity="0"/>');
      }
      return C.scaffold({ title: this.title, sub: this.sub, steps: this.steps, spotY: 300, body: b.join('') });
    },
    update: function (svg, t) {
      var counts = [2, 4, 8, 16];
      for (var i = 0; i < 4; i++) {
        var base = [.02, .24, .40, .52][i];
        var els = svg.querySelectorAll('.an-sel-e' + i);
        for (var j = 0; j < els.length; j++) {
          var q = seg(t, base + j * .006, base + .07 + j * .006);
          els[j].setAttribute('opacity', q.toFixed(3));
          var ex = els[j].getAttribute('cx'), ey = els[j].getAttribute('cy');
          els[j].setAttribute('transform', 'translate(' + ex + ',' + ey + ') scale(' + eob(q).toFixed(3) + ') translate(' + (-ex) + ',' + (-ey) + ')');
        }
        var lb = svg.querySelector('.an-sel-elab' + i);
        if (lb) {
          var lq = seg(t, base - .02, base + .06);
          lb.setAttribute('opacity', lq.toFixed(2));
          lb.setAttribute('transform', 'translate(' + ((1 - eob(lq)) * 6).toFixed(2) + ',0)');
        }
        var ar = svg.querySelector('.an-sel-arrow' + i);
        if (ar) ar.setAttribute('opacity', seg(t, base + .12, base + .22).toFixed(2));
      }
      var ec = svg.querySelector('.an-sel-expocnt');
      if (ec) {
        ec.setAttribute('opacity', seg(t, .05, .18).toFixed(2));
        var ring = ec.querySelector('.an-sel-ring');
        if (ring) ring.setAttribute('transform', 'rotate(' + (t * 400).toFixed(1) + ')');
      }
      C.baseUpdate(svg, t, { x: 0, y: 0, s: 1 });
      C.setStep(svg, this, t, this.spans);
    }
  };
})(window.ANIML8);

/* ===================== الواجهة ===================== */
(function (A) {
  var S = A.SCENES;
  var DUR = 15000;           /* مدة المشهد بالكامل */

  function reduced() {
    try { return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; }
  }

  function frame(id, t) {
    var sc = S[id];
    if (!sc) return '';
    var d = document.createElement('div');
    d.className = 'an-sel-stage';
    d.innerHTML = sc.html();
    var svg = d.querySelector('svg');
    try { sc.update(svg, Math.max(0, Math.min(1, t))); } catch (e) { }
    return d.innerHTML;
  }

  function stepBar(inst) {
    var bar = document.createElement('div');
    bar.className = 'an-bar';
    bar.innerHTML = '<span class="an-step"></span><button class="an-btn" type="button">الخطوة اللي بعدها</button>';
    inst.stage.appendChild(bar);
    inst.bar = bar;
    var idx = 0;
    var spans = inst.scene.spans || [0];
    function show() {
      inst.t = Math.min(1, spans[Math.min(idx, spans.length - 1)] + .12);
      inst.scene.update(inst.svg, inst.t);
      bar.querySelector('.an-step').textContent = inst.scene.steps[Math.min(idx, inst.scene.steps.length - 1)];
    }
    bar.querySelector('.an-btn').addEventListener('click', function () {
      idx = (idx + 1) % inst.scene.steps.length;
      show();
    });
    inst.barShow = show;
    show();
  }

  function play(inst) {
    if (inst.playing) return inst;
    inst.playing = true;
    var start = null, beat = -1;
    var scene = inst.scene;
    var total = scene.total || DUR;
    var spans = scene.spans || [0];
    function audioFor(i) {
      var list = AUD[inst.id];
      if (!list || !list.length) return null;
      var a = list[Math.min(i, list.length - 1)];
      if (!a) return null;
      try { a.pause(); a.currentTime = 0; } catch (e) { }
      return a;
    }
    function tick(now) {
      if (!inst.playing) return;
      if (start === null) start = now;
      var t = (now - start) / total;
      if (t > 1) t = 1;
      inst.t = t;
      var bi = 0;
      for (var k = 0; k < spans.length; k++) if (t >= spans[k]) bi = k;
      if (bi !== beat) {
        beat = bi;
        var a = audioFor(bi);
        if (a) { try { var pr = a.play(); if (pr && pr.catch) pr.catch(function () { }); } catch (e) { } }
      }
      scene.update(inst.svg, t);
      if (t >= 1 && !AUD[inst.id]) { start = now - (total + 1400); }
      inst.raf = window.requestAnimationFrame(tick);
    }
    inst.raf = window.requestAnimationFrame(tick);
    return inst;
  }

  function pause(inst) {
    inst = inst || null;
    if (!inst) return;
    var list = AUD[inst.id];
    if (list) for (var i = 0; i < list.length; i++) { try { if (list[i]) list[i].pause(); } catch (e) { } }
    inst.playing = false;
    if (inst.raf) window.cancelAnimationFrame(inst.raf);
    inst.raf = 0;
  }

  function destroy(host) {
    if (!host) return;
    var inst = host.__animl8;
    if (inst) { pause(inst); }
    host.__animl8 = null;
    host.innerHTML = '';
  }

  function mount(host, id, opts) {
    opts = opts || {};
    var sc = S[id];
    if (!host || !sc) return null;
    destroy(host);
    var stage = document.createElement('div');
    stage.className = 'an-sel-stage';
    stage.innerHTML = sc.html();
    host.appendChild(stage);
    var svg = stage.querySelector('svg');
    var inst = { host: host, id: id, scene: sc, stage: stage, svg: svg, t: 0, raf: 0, playing: false };
    host.__animl8 = inst;
    LIVE[id + '#' + (Object.keys(LIVE).length + 1)] = inst;
    var isReduced = reduced();
    if (opts.static || isReduced) {
      inst.t = (opts.t != null ? opts.t : .999);
      sc.update(svg, inst.t);
      if (isReduced || opts.steps) stepBar(inst);
    } else {
      play(inst);
    }
    return inst;
  }

  /* الصوت: A.setAudio({"an-sel-gir":["narration/an-sel-gir-n1.mp3", ...]}) — ملفات جوه الحزمة، أوفلاين */
  var AUD = {};
  A.setAudio = function (map) {
    for (var k in map) if (map.hasOwnProperty(k)) {
      AUD[k] = map[k].map(function (src) { return typeof src === 'string' ? new Audio(src) : src; });
    }
    return AUD;
  };
  /* التوقيت: A.setDurations(id,[مدة١,مدة٢,...]) بالثواني — الخط الزمني يتبني منها */
  A.setDurations = function (id, durs) {
    var sc = S[id];
    if (!sc || !durs || !durs.length) return null;
    var tot = 0, i;
    for (i = 0; i < durs.length; i++) tot += durs[i];
    if (!tot) return null;
    var acc = 0;
    sc.spans = [];
    for (i = 0; i < durs.length; i++) { sc.spans.push(+(acc / tot).toFixed(4)); acc += durs[i]; }
    sc.durs = durs.slice();
    sc.total = Math.round(tot * 1000);
    return { total: tot, spans: sc.spans };
  };
  /* نفس الحاجة بس بمفاتيح فريدة: {'gir-1':3.4,'gir-2':2.9,...} — البادئة بتحدد المشهد */
  A.setDurationsAll = function (map) {
    var groups = {}, out = {}, k, i, sc, short, idx;
    for (k in map) {
      if (!map.hasOwnProperty(k)) continue;
      i = k.lastIndexOf('-');
      if (i < 1) continue;
      short = k.slice(0, i); idx = parseInt(k.slice(i + 1), 10) - 1;
      if (!(idx >= 0)) continue;
      (groups[short] = groups[short] || [])[idx] = +map[k];
    }
    for (short in groups) {
      if (!groups.hasOwnProperty(short)) continue;
      for (k in S) {
        if (!S.hasOwnProperty(k)) continue;
        if (k.split('-')[k.split('-').length - 1] === short) {
          sc = S[k];
          var arr = groups[short];
          for (i = 0; i < arr.length; i++) if (!(arr[i] >= 0)) arr[i] = 0;
          out[k] = A.setDurations(k, arr);
        }
      }
    }
    return out;
  };
  A.timeline = function (id) {
    var sc = S[id];
    if (!sc) return [];
    var sp = sc.spans || [0], out = [], beats = sc.beats || sc.steps || [];
    for (var i = 0; i < beats.length; i++) {
      var st = sp[i] != null ? sp[i] : i / beats.length;
      var en = sp[i + 1] != null ? sp[i + 1] : 1;
      out.push({ id: 'n' + (i + 1), start: +(st * (sc.total ? sc.total / 1000 : DUR / 1000)).toFixed(2), end: +(en * (sc.total ? sc.total / 1000 : DUR / 1000)).toFixed(2), text: beats[i] });
    }
    return out;
  };
  A.hasAudio = function (id) { return !!AUD[id]; };
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { for (var k in LIVE) if (LIVE.hasOwnProperty(k)) pause(LIVE[k]); }
    });
  }
  var LIVE = {};
  A.list = [];
  for (var k in S) if (S.hasOwnProperty(k)) A.list.push({ id: k, title: S[k].title, steps: S[k].steps });
  A.mount = mount;
  A.play = play;
  A.pause = pause;
  A.destroy = destroy;
  A.frame = frame;
  A.renderAt = function (host, id, t) {
    var sc = S[id];
    if (!host || !sc) return false;
    if (!host.__l8stage) {
      host.innerHTML = '<div class="an-sel-stage">' + sc.html() + '</div>';
      host.__l8stage = host.querySelector('.an-sel-stage');
      host.__l8svg = host.querySelector('svg');
      host.__l8id = id;
    }
    if (host.__l8id !== id) {
      host.innerHTML = '<div class="an-sel-stage">' + sc.html() + '</div>';
      host.__l8stage = host.querySelector('.an-sel-stage');
      host.__l8svg = host.querySelector('svg');
      host.__l8id = id;
    }
    sc.update(host.__l8svg, Math.max(0, Math.min(1, t)));
    return true;
  };
  A.stepAt = function (id, n) {
    var sc = S[id]; if (!sc) return '';
    var sp = sc.spans || [0];
    return frame(id, Math.min(1, sp[Math.max(0, Math.min(n, sp.length - 1))] + .12));
  };
  A.duration = DUR;
})(window.ANIML8);
})(window);
