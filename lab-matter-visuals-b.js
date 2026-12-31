/* =====================================================================
   معمل التفاعلات الكيميائية — طبقة رسم واقعية للتفاعلات:
     • الإحلال المزدوج: التعادل (ص١٠) — الترسيب (ص١١) — الحمض مع الكربونات (ص١٠)
     • الاحتراق: الفحم في الأكسجين (ص١٨) — الميثان تام / غير تام / سخام (ص١٨–١٩)
   ملف مستقل تمامًا: لا يعدّل أي ملف محرك، ولا يعتمد على أي مكتبة.
   يُحمَّل بعد lab-matter.js فيسجّل رسّاماته في AzharScience.matterDraw،
   و lab-matter.js يناديها بدل الرسم القديم عند وجودها.
   كل لون وكل رقم هنا معه رابطه في AZS_B_SOURCES أسفل الملف.
   ===================================================================== */
(function () {
  'use strict';
  var NS = (window.AzharScience = window.AzharScience || { labs: {}, widgets: {} });
  var TAU = Math.PI * 2;

  /* ------------------------------ أدوات عامة ------------------------------ */
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function lerp(a, b, k) { return a + (b - a) * k; }
  function smooth(k) { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); }
  function mix(c1, c2, k) {
    return [Math.round(lerp(c1[0], c2[0], k)), Math.round(lerp(c1[1], c2[1], k)), Math.round(lerp(c1[2], c2[2], k))];
  }
  function rgb(c, a) { return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + (a == null ? 1 : a) + ')'; }

  /* مولّد عشوائي ثابت: نفس اللقطة تعطي نفس الشكل كل مرة */
  function prng(seed) {
    var s = seed >>> 0;
    return function () { s = (s + 0x6D2B79F5) >>> 0; var t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }

  /* خلفية المعمل: ضوء علوي، سطح منضدة، ظل ناعم */
  function backdrop(ctx, W, H) {
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#123f31'); g.addColorStop(0.5, '#0c3327'); g.addColorStop(1, '#07211a');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    var s = ctx.createRadialGradient(W * 0.5, -H * 0.15, 8, W * 0.5, H * 0.1, Math.max(W, H) * 0.95);
    s.addColorStop(0, 'rgba(214,255,238,0.14)'); s.addColorStop(0.55, 'rgba(180,240,215,0.05)'); s.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = s; ctx.fillRect(0, 0, W, H);
    var bench = H * 0.635;
    var b = ctx.createLinearGradient(0, bench, 0, H);
    b.addColorStop(0, 'rgba(214,255,238,0.16)'); b.addColorStop(0.18, 'rgba(255,255,255,0.05)');
    b.addColorStop(1, 'rgba(0,0,0,0.42)');
    ctx.fillStyle = b; ctx.fillRect(0, bench, W, H - bench);
    ctx.strokeStyle = 'rgba(226,255,246,0.30)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(0, bench + 0.5); ctx.lineTo(W, bench + 0.5); ctx.stroke();
    var v = ctx.createLinearGradient(0, 0, 0, H);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.28)');
    ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  }

  function shadow(ctx, cx, cy, rx, ry, a) {
    var g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(rx, ry));
    g.addColorStop(0, 'rgba(0,0,0,' + a + ')'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.save(); ctx.translate(cx, cy); ctx.scale(1, ry / Math.max(rx, ry)); ctx.translate(-cx, -cy);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, Math.max(rx, ry), 0, TAU); ctx.fill(); ctx.restore();
  }

  /* زجاج: جسم شفاف بحدود لامعة + انعكاس طويل على الحرف */
  function glassBody(ctx, path, x0, x1) {
    ctx.save();
    var g = ctx.createLinearGradient(x0, 0, x1, 0);
    g.addColorStop(0, 'rgba(226,255,246,0.26)');
    g.addColorStop(0.10, 'rgba(255,255,255,0.07)');
    g.addColorStop(0.42, 'rgba(186,238,222,0.03)');
    g.addColorStop(0.70, 'rgba(255,255,255,0.10)');
    g.addColorStop(0.92, 'rgba(226,255,246,0.18)');
    g.addColorStop(1, 'rgba(226,255,246,0.30)');
    ctx.fillStyle = g; path(); ctx.fill();
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(12,40,33,0.55)'; ctx.lineWidth = 3.4; path(); ctx.stroke();
    ctx.strokeStyle = 'rgba(232,255,248,0.66)'; ctx.lineWidth = 1.5; path(); ctx.stroke();
    ctx.restore();
  }

  /* حلقة حافة سميكة (شفتين) أعلى الزجاجة */
  function rim(ctx, cx, cy, rx, ry) {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, TAU);
    ctx.ellipse(cx, cy, Math.max(1, rx - 2.6), Math.max(0.8, ry - 1.6), 0, 0, TAU, true);
    var g = ctx.createLinearGradient(cx - rx, 0, cx + rx, 0);
    g.addColorStop(0, 'rgba(255,255,255,0.85)'); g.addColorStop(0.35, 'rgba(226,255,246,0.42)');
    g.addColorStop(0.7, 'rgba(255,255,255,0.30)'); g.addColorStop(1, 'rgba(255,255,255,0.88)');
    ctx.fillStyle = g; ctx.fill('evenodd');
    ctx.strokeStyle = 'rgba(238,255,251,0.75)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.restore();
  }

  /* شريط انعكاس رأسي داخل الزجاج */
  function glassStreak(ctx, x, y0, y1, w, a) {
    var g = ctx.createLinearGradient(x, 0, x + w, 0);
    g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.45, 'rgba(255,255,255,' + a + ')'); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.fillRect(x, y0, w, y1 - y0);
  }

  /* سائل: تدرّج + سطح منحني (هلال) + لمعة على السطح */
  function liquidFill(ctx, x, yTop, w, yBottom, col, alpha) {
    var g = ctx.createLinearGradient(0, yTop, 0, yBottom);
    g.addColorStop(0, rgb(col, alpha * 0.78)); g.addColorStop(0.35, rgb(col, alpha));
    g.addColorStop(1, rgb(mix(col, [10, 40, 32], 0.45), alpha * 1.05));
    ctx.fillStyle = g; ctx.fillRect(x, yTop, w, yBottom - yTop);
    var ry = Math.max(2, w * 0.045);
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.beginPath(); ctx.ellipse(x + w / 2, yTop, w / 2, ry, 0, 0, TAU); ctx.fill();
    /* خط سطح الماء واضح */
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(x + w / 2, yTop, w / 2, ry, 0, 0, TAU); ctx.stroke();
    /* هلال صاعد عند الجدارين */
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.moveTo(x + 1.5, yTop - ry * 0.2); ctx.quadraticCurveTo(x + 1.5, yTop - ry * 1.5, x + 4, yTop - ry * 1.9); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + w - 1.5, yTop - ry * 0.2); ctx.quadraticCurveTo(x + w - 1.5, yTop - ry * 1.5, x + w - 4, yTop - ry * 1.9); ctx.stroke();
    /* لمعة على السطح */
    ctx.fillStyle = 'rgba(255,255,255,0.30)';
    ctx.beginPath(); ctx.ellipse(x + w * 0.33, yTop + 0.5, w * 0.17, ry * 0.45, 0, 0, TAU); ctx.fill();
  }

  /* فقاعة: جسم شفاف بحدود بيضاء ونقطة لمعة */
  function bubble(ctx, x, y, r, a) {
    var g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r);
    g.addColorStop(0, 'rgba(255,255,255,' + (0.75 * a) + ')'); g.addColorStop(0.45, 'rgba(230,255,246,' + (0.16 * a) + ')');
    g.addColorStop(1, 'rgba(255,255,255,' + (0.42 * a) + ')');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,' + (0.55 * a) + ')'; ctx.lineWidth = 0.8;
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();
  }

  /* لهب حقيقي: ثلاث طبقات (خارجي باهت، متوسط، قلب لامع) + هالة + اهتزاز */
  function flame(ctx, cx, baseY, w, h, cols, t, seed, alpha) {
    var a = alpha == null ? 1 : alpha;
    var gl = ctx.createRadialGradient(cx, baseY - h * 0.34, 2, cx, baseY - h * 0.34, h * 0.95);
    gl.addColorStop(0, rgb(cols[1], 0.42 * a)); gl.addColorStop(0.45, rgb(cols[0], 0.16 * a)); gl.addColorStop(1, rgb(cols[0], 0));
    ctx.fillStyle = gl;
    ctx.beginPath(); ctx.arc(cx, baseY - h * 0.34, h * 0.95, 0, TAU); ctx.fill();
    for (var i = 0; i < 3; i++) {
      var k = i / 2;
      var ww = w * (1 - k * 0.42) * (1 + Math.sin(t * 7 + seed + i) * 0.05);
      var hh = h * (1 - k * 0.30) * (1 + Math.sin(t * 5.3 + seed * 1.7 + i) * 0.06);
      var sway = Math.sin(t * 3.1 + seed + i * 0.9) * w * 0.06;
      var col = cols[Math.min(i, cols.length - 1)];
      ctx.beginPath();
      ctx.moveTo(cx + sway, baseY - hh);
      ctx.bezierCurveTo(cx + ww * 0.62 + sway, baseY - hh * 0.55, cx + ww * 0.5, baseY - hh * 0.06, cx, baseY);
      ctx.bezierCurveTo(cx - ww * 0.5, baseY - hh * 0.06, cx - ww * 0.62 + sway, baseY - hh * 0.55, cx + sway, baseY - hh);
      var fg = ctx.createLinearGradient(0, baseY - hh, 0, baseY);
      fg.addColorStop(0, rgb(col, 0.10 * a)); fg.addColorStop(0.45, rgb(col, (0.55 - k * 0.12) * a));
      fg.addColorStop(1, rgb(col, (0.92 - k * 0.15) * a));
      ctx.fillStyle = fg; ctx.fill();
    }
    /* قلب أزرق فاتح عند القاعدة كما في لهب البنزن */
    ctx.save();
    var core = ctx.createLinearGradient(0, baseY - h * 0.34, 0, baseY);
    core.addColorStop(0, 'rgba(255,255,255,0)'); core.addColorStop(0.6, 'rgba(255,255,255,' + (0.16 * a) + ')');
    core.addColorStop(1, 'rgba(255,255,255,' + (0.30 * a) + ')');
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.moveTo(cx, baseY - h * 0.34);
    ctx.quadraticCurveTo(cx + w * 0.13, baseY - h * 0.1, cx, baseY);
    ctx.quadraticCurveTo(cx - w * 0.13, baseY - h * 0.1, cx, baseY - h * 0.34);
    ctx.fill(); ctx.restore();
  }

  /* قطرة ساقطة */
  function droplet(ctx, x, y, r) {
    var g = ctx.createRadialGradient(x - r * 0.4, y - r * 0.4, r * 0.15, x, y, r);
    g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(0.5, 'rgba(196,236,226,0.72)'); g.addColorStop(1, 'rgba(120,190,170,0.55)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(x, y, r * 0.78, r * 1.06, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.beginPath(); ctx.arc(x - r * 0.28, y - r * 0.32, r * 0.22, 0, TAU); ctx.fill();
  }

  /* ماصة / قطّارة فوق الوعاء */
  function dropper(ctx, cx, yTop, yTip, bulb) {
    ctx.save();
    var g = ctx.createLinearGradient(cx - 7, 0, cx + 7, 0);
    g.addColorStop(0, 'rgba(255,255,255,0.42)'); g.addColorStop(0.4, 'rgba(255,255,255,0.14)');
    g.addColorStop(0.7, 'rgba(210,245,235,0.30)'); g.addColorStop(1, 'rgba(255,255,255,0.46)');
    ctx.fillStyle = g; ctx.strokeStyle = 'rgba(235,255,248,0.62)'; ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(cx - 6, yTop + 10); ctx.lineTo(cx - 4, yTip - 4); ctx.lineTo(cx, yTip);
    ctx.lineTo(cx + 4, yTip - 4); ctx.lineTo(cx + 6, yTop + 10); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fillRect(cx - 2.2, yTop + 12, 1.6, Math.max(2, yTip - yTop - 22));
    if (bulb) {
      var bg = ctx.createRadialGradient(cx - 4, yTop - 8, 2, cx, yTop - 2, 14);
      bg.addColorStop(0, 'rgba(255,255,255,0.5)'); bg.addColorStop(1, 'rgba(150,210,190,0.55)');
      ctx.fillStyle = bg; ctx.beginPath(); ctx.ellipse(cx, yTop - 2, 9, 12, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.stroke();
    }
    ctx.restore();
  }

  /* أنبوبة اختبار: قاع نصف دائري */
  function testTube(ctx, cx, yTop, w, yBottom) {
    var hw = w / 2, r = hw;
    glassBody(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(cx - hw, yTop);
      ctx.lineTo(cx - hw, yBottom - r);
      ctx.arc(cx, yBottom - r, r, Math.PI, 0, true);
      ctx.lineTo(cx + hw, yTop);
    }, cx - hw, cx + hw);
    rim(ctx, cx, yTop, hw, 3.8);
    glassStreak(ctx, cx - hw + 4, yTop + 6, yBottom - 6, 4.5, 0.30);
    glassStreak(ctx, cx + hw - 10, yTop + 10, yBottom - 10, 2.6, 0.14);
  }

  /* كأس زجاجي */
  function beaker(ctx, cx, yTop, w, yBottom) {
    var hw = w / 2, r = 6;
    glassBody(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(cx - hw, yTop);
      ctx.lineTo(cx - hw, yBottom - r);
      ctx.quadraticCurveTo(cx - hw, yBottom, cx - hw + r, yBottom);
      ctx.lineTo(cx + hw - r, yBottom);
      ctx.quadraticCurveTo(cx + hw, yBottom, cx + hw, yBottom - r);
      ctx.lineTo(cx + hw, yTop);
    }, cx - hw, cx + hw);
    rim(ctx, cx, yTop, hw, 4.4);
    glassStreak(ctx, cx - hw + 5, yTop + 8, yBottom - 8, 5.5, 0.30);
    glassStreak(ctx, cx + hw - 11, yTop + 12, yBottom - 12, 3, 0.14);
  }

  /* دورق مخروطي + عنق */
  function conicalFlask(ctx, cx, yTopNeck, neckH, bodyW, yBottom) {
    var hw = bodyW / 2, nw = 7;
    glassBody(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(cx - nw, yTopNeck);
      ctx.lineTo(cx - nw, yTopNeck + neckH);
      ctx.lineTo(cx - hw, yBottom - 8);
      ctx.quadraticCurveTo(cx - hw, yBottom, cx - hw + 8, yBottom);
      ctx.lineTo(cx + hw - 8, yBottom);
      ctx.quadraticCurveTo(cx + hw, yBottom, cx + hw, yBottom - 8);
      ctx.lineTo(cx + nw, yTopNeck + neckH);
      ctx.lineTo(cx + nw, yTopNeck);
    }, cx - hw, cx + hw);
    ctx.strokeStyle = 'rgba(235,255,250,0.72)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(cx, yTopNeck, nw, 3, 0, 0, TAU); ctx.stroke();
    glassStreak(ctx, cx - nw - 2, yTopNeck + neckH + 4, yBottom - 10, 4, 0.16);
  }

  /* داخل الدورق المخروطي (للقطع) */
  function flaskClip(ctx, cx, yTopNeck, neckH, bodyW, yBottom) {
    var hw = bodyW / 2 - 3, nw = 5;
    ctx.beginPath();
    ctx.moveTo(cx - nw, yTopNeck + 5);
    ctx.lineTo(cx - nw, yTopNeck + neckH);
    ctx.lineTo(cx - hw, yBottom - 11);
    ctx.quadraticCurveTo(cx - hw, yBottom - 3, cx - hw + 8, yBottom - 3);
    ctx.lineTo(cx + hw - 8, yBottom - 3);
    ctx.quadraticCurveTo(cx + hw, yBottom - 3, cx + hw, yBottom - 11);
    ctx.lineTo(cx + nw, yTopNeck + neckH);
    ctx.lineTo(cx + nw, yTopNeck + 5);
    ctx.closePath();
  }

  /* موقد بنزن */
  function bunsen(ctx, cx, baseY, airOpen, barrelH) {
    barrelH = barrelH || 40;
    var bw = 11;
    shadow(ctx, cx, baseY + 3, 26, 7, 0.55);
    var bg = ctx.createLinearGradient(cx - 24, 0, cx + 24, 0);
    bg.addColorStop(0, '#2c3a35'); bg.addColorStop(0.45, '#6c7d76'); bg.addColorStop(1, '#1d2724');
    ctx.fillStyle = bg;
    ctx.beginPath(); ctx.ellipse(cx, baseY, 24, 7, 0, 0, TAU); ctx.fill();
    ctx.fillRect(cx - 24, baseY - 5, 48, 5);
    ctx.beginPath(); ctx.ellipse(cx, baseY - 5, 24, 6.5, 0, 0, TAU); ctx.fillStyle = '#3b4a45'; ctx.fill();
    var g2 = ctx.createLinearGradient(cx - bw / 2, 0, cx + bw / 2, 0);
    g2.addColorStop(0, '#59665f'); g2.addColorStop(0.3, '#c9d6cf'); g2.addColorStop(0.6, '#8d9c95'); g2.addColorStop(1, '#4a5751');
    ctx.fillStyle = g2; ctx.fillRect(cx - bw / 2, baseY - 6 - barrelH, bw, barrelH);
    ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fillRect(cx - bw / 2 + 2, baseY - 6 - barrelH, 1.4, barrelH);
    ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 1;
    ctx.strokeRect(cx - bw / 2, baseY - 6 - barrelH, bw, barrelH);
    /* فتحة الهواء */
    var ay = baseY - 12;
    ctx.fillStyle = airOpen > 0.5 ? '#0b1512' : '#243029';
    ctx.beginPath(); ctx.ellipse(cx, ay, 5.5, 3.2, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.stroke();
    if (airOpen > 0.5) {
      ctx.fillStyle = 'rgba(140,215,255,0.55)';
      ctx.beginPath(); ctx.ellipse(cx, ay, 3.4, 1.9, 0, 0, TAU); ctx.fill();
    }
    /* خرطوم الغاز */
    ctx.strokeStyle = '#2b3a34'; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx + 12, baseY - 9); ctx.bezierCurveTo(cx + 40, baseY - 8, cx + 52, baseY - 2, cx + 70, baseY - 3); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(cx + 12, baseY - 10.5); ctx.bezierCurveTo(cx + 40, baseY - 9.5, cx + 52, baseY - 3.5, cx + 70, baseY - 4.5); ctx.stroke();
    return { top: baseY - 6 - barrelH, cx: cx };
  }

  /* ==================================================================
     ١) التعادل: هيدروكسيد الصوديوم + حمض الهيدروكلوريك (الكتاب ص١٠)
        المحلول بنفسجي مع اليونيفرسال، ثم أخضر عند التعادل، ثم أصفر
        فبرتقالي فأحمر مع زيادة الحمض. ألوان اليونيفرسال من شكل (٢٠).
     ================================================================== */
  var UI = { purple: [124, 64, 178], green: [46, 140, 84], yellow: [226, 196, 48], orange: [232, 132, 42], red: [198, 44, 38] };

  function drawNeutralisation(ctx, t, W, H) {
    backdrop(ctx, W, H);
    var cx = W * 0.5, bw = Math.min(104, Math.max(70, W * 0.26));
    var yTop = H * 0.30, yBottom = H * 0.63;
    var per = 11, k = t % per;

    /* لون المحلول حسب كمية الحمض المضافة */
    var col, swirl = 0;
    if (k < 1.2) { col = UI.purple; }
    else if (k < 3.8) { col = mix(UI.purple, UI.green, smooth((k - 1.2) / 2.6)); swirl = 1; }
    else if (k < 5.2) { col = UI.green; }
    else if (k < 6.6) { col = mix(UI.green, UI.yellow, smooth((k - 5.2) / 1.4)); swirl = 1; }
    else if (k < 7.8) { col = mix(UI.yellow, UI.orange, smooth((k - 6.6) / 1.2)); }
    else if (k < 9.0) { col = mix(UI.orange, UI.red, smooth((k - 7.8) / 1.2)); }
    else { col = UI.red; }
    var fade = k > 10.2 ? 1 - (k - 10.2) / 0.8 : 1;

    shadow(ctx, cx, yBottom + 2, bw * 0.7, 8, 0.55);
    var liqTop = yTop + 12;
    liquidFill(ctx, cx - bw / 2 + 1.5, liqTop, bw - 3, yBottom - 1.5, col, 0.62 * fade);

    /* دوّامة خلط: بقع لونية تدور داخل السائل */
    if (swirl > 0) {
      ctx.save();
      ctx.beginPath(); ctx.rect(cx - bw / 2, liqTop, bw, yBottom - liqTop); ctx.clip();
      for (var s = 0; s < 3; s++) {
        var ang = t * 1.6 + s * 2.1, rr = bw * 0.26;
        var sx = cx + Math.cos(ang) * rr, sy = liqTop + (yBottom - liqTop) * (0.35 + 0.2 * Math.sin(t + s));
        var sg = ctx.createRadialGradient(sx, sy, 0, sx, sy, bw * 0.3);
        sg.addColorStop(0, rgb(mix(col, [255, 255, 255], 0.25), 0.16)); sg.addColorStop(1, rgb(col, 0));
        ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(sx, sy, bw * 0.3, 0, TAU); ctx.fill();
      }
      ctx.restore();
    }
    beaker(ctx, cx, yTop, bw, yBottom);
    /* حرف سائل أعلى الكأس */
    ctx.strokeStyle = rgb(mix(col, [255, 255, 255], 0.3), 0.55); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.ellipse(cx, liqTop, bw / 2 - 2, 3, 0, 0, TAU); ctx.stroke();

    /* الحمض يقطر من الماصة */
    dropper(ctx, cx, 15, liqTop - 12, true);
    if (k > 0.9 && k < 9.2) {
      var cyc = (k * 1.15) % 1;
      var dy = lerp(liqTop - 12, liqTop + 2, cyc);
      droplet(ctx, cx, dy, 3.1);
      if (cyc < 0.16) {
        ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.ellipse(cx, liqTop, 3 + cyc * 26, 1.4 + cyc * 4, 0, 0, TAU); ctx.stroke();
      }
    }
    /* نقطة التعادل: توهج أخضر خفيف يوضح pH ٧ */
    if (k > 3.2 && k < 5.6) {
      var ga = Math.max(0, 1 - Math.abs(k - 4.4) / 1.2) * 0.5;
      var gg = ctx.createRadialGradient(cx, liqTop + 22, 2, cx, liqTop + 22, bw * 0.9);
      gg.addColorStop(0, 'rgba(120,255,190,' + ga * 0.35 + ')'); gg.addColorStop(1, 'rgba(120,255,190,0)');
      ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(cx, liqTop + 22, bw * 0.9, 0, TAU); ctx.fill();
    }
  }

  /* ==================================================================
     ٢) حمض الهيدروكلوريك + كربونات الصوديوم (الكتاب ص١٠، شكل ٢١)
        دورق + قمع + أنبوبة توصيل إلى كأس ماء جير رائق: فوران قوي،
        ثم يتعكر ماء الجير ويتحول إلى لبني.
     ================================================================== */
  function drawCarbonate(ctx, t, W, H) {
    backdrop(ctx, W, H);
    var k = t % 12;
    var fx = W * 0.33, bx = W * 0.76;
    var yBottom = H * 0.63, bw = Math.min(96, Math.max(64, W * 0.24));
    var neckTop = H * 0.175, neckH = 10;

    shadow(ctx, fx, yBottom + 2, bw * 0.66, 7, 0.55);
    ctx.save(); flaskClip(ctx, fx, neckTop, neckH, bw, yBottom); ctx.clip();
    /* سائل الحمض داخل الدورق يزيد تدريجيًا */
    var liqK = smooth((k - 0.6) / 2.4);
    var liqTop = lerp(yBottom - 6, yBottom - 40, liqK);
    if (liqK > 0.02) liquidFill(ctx, fx - bw * 0.36, liqTop, bw * 0.72, yBottom - 2, [206, 232, 226], 0.30);

    /* مسحوق كربونات الصوديوم الأبيض في القاع */
    var pr = prng(7);
    ctx.save();
    ctx.beginPath(); ctx.moveTo(fx - bw * 0.34, yBottom - 2);
    ctx.quadraticCurveTo(fx - bw * 0.16, yBottom - 16, fx + bw * 0.05, yBottom - 10);
    ctx.quadraticCurveTo(fx + bw * 0.24, yBottom - 18, fx + bw * 0.34, yBottom - 2);
    ctx.closePath();
    var pg = ctx.createLinearGradient(0, yBottom - 18, 0, yBottom);
    pg.addColorStop(0, 'rgba(255,255,255,0.92)'); pg.addColorStop(1, 'rgba(206,214,210,0.85)');
    ctx.fillStyle = pg; ctx.fill();
    ctx.globalAlpha = 0.5; ctx.fillStyle = 'rgba(255,255,255,0.9)';
    for (var i = 0; i < 26; i++) {
      var px = fx - bw * 0.3 + pr() * bw * 0.6, py = yBottom - 2 - pr() * 12;
      ctx.beginPath(); ctx.arc(px, py, 0.7 + pr() * 1.5, 0, TAU); ctx.fill();
    }
    ctx.globalAlpha = 1; ctx.restore();

    /* فقاعات ثاني أكسيد الكربون */
    var bub = Math.min(1, Math.max(0, (k - 1.6) / 1.2)) * (k < 9 ? 1 : Math.max(0, (11.2 - k) / 2.2));
    if (bub > 0.02) {
      ctx.save();
      ctx.beginPath(); ctx.rect(fx - bw * 0.44, liqTop - 4, bw * 0.88, yBottom - liqTop + 4); ctx.clip();
      var r2 = prng(21);
      for (var b = 0; b < 34; b++) {
        var sp = 0.55 + r2() * 0.75, ph = (t * sp * 0.9 + b * 0.37) % 1;
        var bx2 = fx - bw * 0.3 + r2() * bw * 0.6 + Math.sin(ph * 7 + b) * 2.4;
        var by2 = yBottom - 6 - ph * (yBottom - 6 - liqTop);
        var rad = (0.9 + r2() * r2() * 4.2) * (0.7 + ph * 0.7);
        bubble(ctx, bx2, by2, rad, bub * (1 - ph * 0.35));
      }
      /* رغوة على السطح */
      ctx.fillStyle = 'rgba(240,255,250,' + 0.55 * bub + ')';
      for (var f = 0; f < 16; f++) {
        var fr = prng(90 + f)();
        ctx.beginPath(); ctx.arc(fx - bw * 0.3 + fr * bw * 0.6, liqTop + Math.sin(t * 3 + f) * 1.6, 2 + fr * 3, 0, TAU); ctx.fill();
      }
      ctx.restore();
    }
    ctx.restore();
    conicalFlask(ctx, fx, neckTop, neckH, bw, yBottom);

    /* قمع إضافة الحمض + سدادة */
    ctx.save();
    ctx.fillStyle = 'rgba(60,72,68,0.9)';
    ctx.beginPath(); ctx.ellipse(fx, neckTop + 1, 11, 4, 0, 0, TAU); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = 'rgba(230,255,248,0.65)'; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(fx - 2.5, neckTop - 2); ctx.lineTo(fx - 2.5, H * 0.10); ctx.lineTo(fx + 2.5, H * 0.10); ctx.lineTo(fx + 2.5, neckTop - 2); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(fx - 2, H * 0.10, 1.2, neckTop - H * 0.10 - 4);
    ctx.fillStyle = '#8fa39a';
    ctx.beginPath(); ctx.moveTo(fx - 14, H * 0.055); ctx.lineTo(fx + 14, H * 0.055); ctx.lineTo(fx + 4, H * 0.105); ctx.lineTo(fx - 4, H * 0.105); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c9d6cf'; ctx.beginPath(); ctx.ellipse(fx, H * 0.055, 14, 4, 0, 0, TAU); ctx.fill();
    /* صنبور */
    ctx.fillStyle = '#cfd9d4'; ctx.beginPath(); ctx.arc(fx + 7, H * 0.125, 3.4, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 0.8; ctx.stroke();

    /* أنبوبة التوصيل إلى كأس ماء الجير */
    ctx.strokeStyle = 'rgba(228,255,246,0.55)'; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(fx + 9, neckTop + 3);
    ctx.bezierCurveTo(fx + 40, neckTop - 4, bx - 24, H * 0.13, bx - 2, H * 0.335 + 16);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.30)'; ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(fx + 9, neckTop + 1.4);
    ctx.bezierCurveTo(fx + 40, neckTop - 5.6, bx - 24, H * 0.122, bx - 2, H * 0.335 + 15);
    ctx.stroke();

    /* كأس ماء الجير */
    var bwid = Math.min(70, Math.max(46, W * 0.17)), byTop = H * 0.335;
    shadow(ctx, bx, yBottom + 2, bwid * 0.7, 7, 0.55);
    var milk = smooth((k - 3.4) / 3.2);
    liquidFill(ctx, bx - bwid / 2 + 1.5, byTop + 10, bwid - 3, yBottom - 1.5, [214, 240, 235], 0.26);
    if (milk > 0.01) {
      ctx.save();
      ctx.beginPath(); ctx.rect(bx - bwid / 2, byTop + 10, bwid, yBottom - byTop - 10); ctx.clip();
      var mg = ctx.createLinearGradient(0, byTop + 10, 0, yBottom);
      mg.addColorStop(0, 'rgba(255,255,255,' + 0.55 * milk + ')');
      mg.addColorStop(0.55, 'rgba(250,253,252,' + 0.78 * milk + ')');
      mg.addColorStop(1, 'rgba(232,238,236,' + 0.90 * milk + ')');
      ctx.fillStyle = mg; ctx.fillRect(bx - bwid / 2, byTop + 10, bwid, yBottom - byTop - 10);
      var r3 = prng(55);
      for (var m2 = 0; m2 < 70; m2++) {
        var qa2 = r3(), qb2 = r3(), qc2 = r3();
        var mx = bx - bwid / 2 + qa2 * bwid;
        var my = byTop + 12 + ((qb2 + t * 0.045 * (0.4 + qc2)) % 1) * (yBottom - byTop - 16);
        var mr = 0.5 + qc2 * qc2 * 2.6;
        ctx.fillStyle = 'rgba(255,255,255,' + (0.35 + qb2 * 0.35) * milk + ')';
        ctx.beginPath(); ctx.arc(mx, my, mr, 0, TAU); ctx.fill();
      }
      ctx.restore();
    }
    beaker(ctx, bx, byTop, bwid, yBottom);
  }

  /* ==================================================================
     ٣) الترسيب: نترات الفضة + كلوريد الصوديوم (الكتاب ص١١، شكل ٢٢)
        سحابة بيضاء فورية من كلوريد الفضة تستقر راسبًا في القاع.
        (التحول البنفسجي بالضوء انحلال ضوئي، مكانه معمل الانحلال.)
     ================================================================== */
  function drawPrecipitation(ctx, t, W, H) {
    backdrop(ctx, W, H);
    var k = t % 10.5;
    var cx = W * 0.5, tw = Math.min(52, Math.max(38, W * 0.13));
    var yTop = H * 0.165, yBottom = H * 0.63, liqTop = H * 0.30;
    var pr = prng(31);

    shadow(ctx, cx, yBottom + 2, tw * 0.9, 6, 0.5);
    /* المحلول الشفاف */
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx - tw / 2 + 1.5, liqTop);
    ctx.lineTo(cx - tw / 2 + 1.5, yBottom - tw / 2);
    ctx.arc(cx, yBottom - tw / 2, tw / 2 - 1.5, Math.PI, 0, true);
    ctx.lineTo(cx + tw / 2 - 1.5, liqTop);
    ctx.closePath();
    var lg = ctx.createLinearGradient(0, liqTop, 0, yBottom);
    lg.addColorStop(0, 'rgba(198,232,224,0.20)'); lg.addColorStop(1, 'rgba(150,205,190,0.30)');
    ctx.fillStyle = lg; ctx.fill(); ctx.restore();

    /* سحابة الراسب: تظهر عند اصطدام القطرة ثم تنتشر وتستقر */
    var hit = 1.75;
    var cloud = clamp((k - hit) / 0.5, 0, 1) * (k < 9.6 ? 1 : Math.max(0, (10.5 - k) / 0.9));
    if (cloud > 0.01) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx - tw / 2 + 1, liqTop); ctx.lineTo(cx - tw / 2 + 1, yBottom - tw / 2);
      ctx.arc(cx, yBottom - tw / 2, tw / 2 - 1, Math.PI, 0, true);
      ctx.lineTo(cx + tw / 2 - 1, liqTop); ctx.closePath(); ctx.clip();
      var grow = clamp((k - hit) / 2.6, 0, 1);
      for (var c = 0; c < 9; c++) {
        var rr = prng(70 + c);
        var px = cx + (rr() - 0.5) * tw * 0.8;
        var py = liqTop + (yBottom - liqTop) * (0.25 + rr() * 0.5) + grow * (yBottom - liqTop) * 0.15;
        var rad = tw * (0.22 + 0.5 * grow) * (0.7 + rr() * 0.6);
        var cg = ctx.createRadialGradient(px, py, 0, px, py, rad);
        cg.addColorStop(0, 'rgba(255,255,255,' + 0.5 * cloud + ')');
        cg.addColorStop(0.6, 'rgba(250,252,252,' + 0.28 * cloud + ')');
        cg.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(px, py, rad, 0, TAU); ctx.fill();
      }
      /* جزيئات بيضاء تهبط */
      var settle = smooth((k - hit - 0.6) / 5.2);
      for (var p = 0; p < 90; p++) {
        var rp = prng(200 + p), q1 = rp(), q2 = rp(), q3 = rp();
        var x0 = cx + (q1 - 0.5) * tw * 0.84;
        var y0 = liqTop + 5 + q2 * (yBottom - liqTop - 14) * 0.85;
        var target = yBottom - tw / 2 + 1 - q3 * 14;
        /* هبوط متصل: كل حبيبة بسرعتها، والكبيرة أسرع */
        var sp = 0.55 + q3 * 0.75;
        var y = lerp(y0, target, clamp(settle * sp + (1 - sp) * 0.12, 0, 1));
        var rad = q2 < 0.14 ? 2.6 + q1 * 2.4 : 0.6 + q2 * q2 * 2.4;
        var a = (0.55 + q1 * 0.35) * cloud;
        ctx.fillStyle = 'rgba(255,255,255,' + a + ')';
        ctx.beginPath(); ctx.arc(x0 + Math.sin(t * 1.2 + p) * (1 + rad * 0.4), y, rad, 0, TAU); ctx.fill();
        if (rad > 2.4) {
          ctx.fillStyle = 'rgba(236,242,240,' + a * 0.6 + ')';
          ctx.beginPath(); ctx.arc(x0 + Math.sin(t * 1.2 + p) * (1 + rad * 0.4) + rad * 0.3, y + rad * 0.3, rad * 0.55, 0, TAU); ctx.fill();
        }
      }
      /* الراسب المستقر في القاع */
      var pile = smooth((k - hit - 2.2) / 4.4);
      if (pile > 0.01) {
        var ph = tw * 0.46 * pile;
        var baseY2 = yBottom - tw / 2 + 2;
        ctx.save();
        ctx.beginPath(); ctx.rect(cx - tw / 2, baseY2 - ph - 4, tw, ph + 8); ctx.clip();
        for (var q = 0; q < 120; q++) {
          var rq2 = prng(700 + q), qa = rq2(), qb = rq2(), qc = rq2();
          var bx3 = cx + (qa - 0.5) * tw * 0.94;
          var by3 = baseY2 - qb * qb * ph;
          var br3 = 0.45 + qc * qc * 1.7;
          var shade = 232 + Math.round(qb * 22);
          ctx.fillStyle = 'rgba(255,255,255,' + (0.72 + qc * 0.25) + ')';
          ctx.beginPath(); ctx.arc(bx3, by3, br3, 0, TAU); ctx.fill();
          ctx.fillStyle = 'rgba(' + shade + ',' + (shade + 4) + ',' + (shade + 2) + ',0.55)';
          ctx.beginPath(); ctx.arc(bx3 + br3 * 0.45, by3 + br3 * 0.5, br3 * 0.62, 0, TAU); ctx.fill();
        }
        ctx.restore();
      }
      ctx.restore();
    }

    testTube(ctx, cx, yTop, tw, yBottom);
    /* سطح السائل */
    ctx.strokeStyle = 'rgba(226,255,246,0.5)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.ellipse(cx, liqTop, tw / 2 - 2, 3, 0, 0, TAU); ctx.stroke();

    /* القطّارة والقطرات */
    dropper(ctx, cx, 17, yTop - 8, true);
    if (k > 1.1 && k < hit + 0.05) {
      var cyc = (k - 1.1) / (hit - 1.1);
      droplet(ctx, cx, lerp(yTop - 10, liqTop - 2, cyc), 3.2);
    }
    if (k > hit && k < hit + 0.45) {
      var e = (k - hit) / 0.45;
      ctx.strokeStyle = 'rgba(255,255,255,' + (0.65 * (1 - e)) + ')'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(cx, liqTop + 1, 4 + e * tw * 0.55, 1.6 + e * 7, 0, 0, TAU); ctx.stroke();
    }
  }

  /* ==================================================================
     ٤) احتراق الفحم في الأكسجين (الكتاب ص١٨، شكل ٦)
        قطعة فحم تتوهج بأحمر برتقالي ساطع مع شرارات، ولهب صغير ملتصق بها.
     ================================================================== */
  function drawCharcoal(ctx, t, W, H) {
    backdrop(ctx, W, H);
    var cx = W * 0.5, jw = Math.min(96, Math.max(70, W * 0.22));
    var jTop = H * 0.065, jBottom = H * 0.63;
    var glow = 0.75 + Math.sin(t * 2.1) * 0.08;

    shadow(ctx, cx, jBottom + 2, jw * 0.62, 7, 0.55);
    /* برطمان زجاجي */
    glassBody(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(cx - jw / 2, jTop);
      ctx.lineTo(cx - jw / 2, jBottom - 6);
      ctx.quadraticCurveTo(cx - jw / 2, jBottom, cx - jw / 2 + 6, jBottom);
      ctx.lineTo(cx + jw / 2 - 6, jBottom);
      ctx.quadraticCurveTo(cx + jw / 2, jBottom, cx + jw / 2, jBottom - 6);
      ctx.lineTo(cx + jw / 2, jTop);
    }, cx - jw / 2, cx + jw / 2);
    ctx.strokeStyle = 'rgba(235,255,250,0.7)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(cx, jTop, jw / 2, 5, 0, 0, TAU); ctx.stroke();
    glassStreak(ctx, cx - jw / 2 + 5, jTop + 10, jBottom - 10, 5, 0.16);
    glassStreak(ctx, cx + jw / 2 - 10, jTop + 14, jBottom - 14, 3.5, 0.09);

    /* توهج داخلي من الفحم على الزجاج */
    var ig = ctx.createRadialGradient(cx, H * 0.5, 4, cx, H * 0.5, jw * 0.95);
    ig.addColorStop(0, 'rgba(255,150,60,' + 0.30 * glow + ')');
    ig.addColorStop(0.5, 'rgba(255,110,40,' + 0.10 * glow + ')');
    ig.addColorStop(1, 'rgba(255,90,30,0)');
    ctx.fillStyle = ig; ctx.fillRect(cx - jw / 2, jTop, jw, jBottom - jTop);

    /* ملقط معدني: ذراعان ينضمان على قطعة الفحم */
    var px = cx + jw * 0.62, py = H * 0.02, tipY = H * 0.40;
    ctx.lineCap = 'round';
    [[-1, '#c9d6d0', 0], [1, '#8d9c96', 1]].forEach(function (arm) {
      ctx.strokeStyle = '#1d2724'; ctx.lineWidth = 5.4;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.quadraticCurveTo(cx + jw * 0.30 + arm[0] * 6, py + H * 0.16, cx + 9 * arm[0], tipY + arm[0] * 3);
      ctx.stroke();
      ctx.strokeStyle = arm[1]; ctx.lineWidth = 3.6;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.quadraticCurveTo(cx + jw * 0.30 + arm[0] * 6, py + H * 0.16, cx + 9 * arm[0], tipY + arm[0] * 3);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.quadraticCurveTo(cx + jw * 0.30 + arm[0] * 6, py + H * 0.155, cx + 9 * arm[0], tipY + arm[0] * 3 - 1.2);
      ctx.stroke();
    });
    ctx.fillStyle = '#6c7d76'; ctx.beginPath(); ctx.arc(px, py, 3.4, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 1; ctx.stroke();

    /* قطعة الفحم: مضلّع غير منتظم بتكسيرات داخلية */
    var pr = prng(11), pts = [], n = 11, lumpR = Math.min(20, jw * 0.24);
    for (var i = 0; i < n; i++) {
      var a = (i / n) * TAU, rr = lumpR * (0.78 + pr() * 0.34);
      pts.push([cx + Math.cos(a) * rr, H * 0.40 + Math.sin(a) * rr * 0.86]);
    }
    ctx.beginPath();
    for (var p = 0; p < n; p++) { var q = pts[p]; if (p === 0) ctx.moveTo(q[0], q[1]); else ctx.lineTo(q[0], q[1]); }
    ctx.closePath();
    var cg = ctx.createRadialGradient(cx - lumpR * 0.3, H * 0.37, 2, cx, H * 0.40, lumpR * 1.2);
    cg.addColorStop(0, '#3a3a38'); cg.addColorStop(0.55, '#1b1b1a'); cg.addColorStop(1, '#0a0a0a');
    ctx.fillStyle = cg; ctx.fill();
    ctx.strokeStyle = 'rgba(120,120,115,0.55)'; ctx.lineWidth = 1; ctx.stroke();

    /* شقوق متوهجة: نوى حمراء برتقالية داخل الفحم */
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (var g = 0; g < 7; g++) {
      var rg = prng(300 + g);
      var gx = cx + (rg() - 0.5) * lumpR * 1.3, gy = H * 0.40 + (rg() - 0.5) * lumpR * 1.1;
      var gr = lumpR * (0.16 + rg() * 0.26) * (0.9 + Math.sin(t * 3 + g) * 0.12);
      var rgd = ctx.createRadialGradient(gx, gy, 0, gx, gy, gr);
      rgd.addColorStop(0, 'rgba(255,224,150,' + 0.85 * glow + ')');
      rgd.addColorStop(0.35, 'rgba(255,120,30,' + 0.55 * glow + ')');
      rgd.addColorStop(1, 'rgba(190,40,10,0)');
      ctx.fillStyle = rgd; ctx.beginPath(); ctx.arc(gx, gy, gr, 0, TAU); ctx.fill();
    }
    ctx.restore();

    /* لهب صغير ملتصق بالسطح العلوي */
    flame(ctx, cx + 1, H * 0.40 - lumpR * 0.70, lumpR * 0.92, lumpR * 1.30, [[255, 120, 40], [255, 190, 80], [255, 245, 210]], t, 2.4, 0.9);

    /* شرارات متطايرة */
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (var s = 0; s < 14; s++) {
      var rs = prng(500 + s), sp = 0.5 + rs() * 0.8;
      var ph = (t * sp + rs()) % 1;
      var sx = cx + (rs() - 0.5) * jw * 0.7 + Math.sin(ph * 6 + s) * 5;
      var sy = H * 0.40 - ph * H * 0.38;
      var sa = (1 - ph) * 0.9;
      ctx.fillStyle = 'rgba(255,' + Math.round(180 + rs() * 60) + ',120,' + sa + ')';
      ctx.beginPath(); ctx.arc(sx, sy, 0.9 + rs() * 1.4, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(255,190,120,' + sa * 0.5 + ')'; ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx - Math.sin(ph * 6 + s) * 3, sy + 4); ctx.stroke();
    }
    ctx.restore();
  }

  /* ==================================================================
     ٥) احتراق الميثان: تام / غير تام / سخام (الكتاب ص١٨ شكل ٧، ص١٩ شكل ٩)
        نفس الموقد: فتحة هواء مفتوحة = لهب أزرق وقاعدة نظيفة،
        فتحة شبه مغلقة = لهب أصفر مضيء، وضيّقة جدًا = لهب أصفر مدخّن
        مع مسحوق أسود من الكربون على قاعدة الأنبوبة الباردة.
     ================================================================== */
  function methaneScene(ctx, t, W, H, mode) {
    backdrop(ctx, W, H);
    var cx = W * 0.46;
    var baseY = H * 0.63;
    var cfg = {
      full: { open: 1, cols: [[130, 195, 255], [58, 138, 232], [226, 244, 255]], h: 38, w: 21 },
      co: { open: 0.35, cols: [[255, 176, 72], [255, 200, 96], [255, 246, 208]], h: 36, w: 23 },
      soot: { open: 0.06, cols: [[255, 196, 92], [248, 146, 44], [255, 238, 196]], h: 33, w: 25 }
    }[mode];
    var b = bunsen(ctx, cx, baseY, cfg.open, 34);
    /* لهب */
    flame(ctx, b.cx, b.top, cfg.w, cfg.h, cfg.cols, t, mode === 'full' ? 1.1 : 2.7, mode === 'full' ? 0.85 : 1);
    if (mode === 'soot') {
      /* دخان أسود يتصاعد */
      ctx.save();
      for (var s = 0; s < 7; s++) {
        var rs = prng(600 + s), ph = (t * 0.42 + rs()) % 1;
        var sy = b.top - cfg.h * 0.9 - ph * 34;
        var sx = b.cx + Math.sin(ph * 5 + s) * 9 + (rs() - 0.5) * 6;
        var sa = (1 - ph) * 0.30;
        var sg = ctx.createRadialGradient(sx, sy, 0, sx, sy, 7 + ph * 8);
        sg.addColorStop(0, 'rgba(40,40,42,' + sa + ')'); sg.addColorStop(1, 'rgba(30,30,32,0)');
        ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(sx, sy, 7 + ph * 8, 0, TAU); ctx.fill();
      }
      ctx.restore();
    }
    /* أنبوبة اختبار ممسوكة بماسك فوق اللهب */
    var tubeY = Math.max(24, b.top - cfg.h - 6), tilt = -0.26;
    ctx.save();
    ctx.translate(cx + 12, tubeY);
    ctx.rotate(tilt);
    var tl = 58, tr = 8.6;
    glassBody(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(-tl / 2, -tr);
      ctx.lineTo(tl / 2 - 6, -tr);
      ctx.quadraticCurveTo(tl / 2, -tr, tl / 2, -tr + 6);
      ctx.lineTo(tl / 2, tr - 6);
      ctx.quadraticCurveTo(tl / 2, tr, tl / 2 - 6, tr);
      ctx.lineTo(-tl / 2 + tr, tr);
      ctx.arc(-tl / 2 + tr, 0, tr, Math.PI / 2, -Math.PI / 2, true);
    }, -tl / 2, tl / 2);
    /* ماء داخل الأنبوبة */
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-tl / 2 + 6, -tr + 2); ctx.lineTo(tl / 2 - 8, -tr + 2);
    ctx.lineTo(tl / 2 - 8, tr - 2); ctx.lineTo(-tl / 2 + 6, tr - 2); ctx.closePath(); ctx.clip();
    var wg = ctx.createLinearGradient(0, -tr, 0, tr);
    wg.addColorStop(0, 'rgba(170,225,235,0.42)'); wg.addColorStop(1, 'rgba(120,190,205,0.55)');
    ctx.fillStyle = wg; ctx.fillRect(-tl / 2 + 4, -tr, tl - 8, tr * 2);
    /* فقاعات غليان خفيفة عند القاعدة */
    if (mode === 'full') {
      var rb = prng(77);
      for (var i = 0; i < 7; i++) {
        var ph2 = (t * 0.9 + rb()) % 1;
        bubble(ctx, -tl / 2 + 12 + rb() * 20, tr - 4 - ph2 * (tr * 2 - 6), 0.9 + rb() * 1.6, 0.5);
      }
    }
    ctx.restore();
    /* قاعدة الأنبوبة: نظيفة أو عليها سخام */
    if (mode === 'soot') {
      var rq = prng(88);
      ctx.fillStyle = 'rgba(18,18,18,0.85)';
      for (var d = 0; d < 40; d++) {
        var dx = -tl / 2 + 3 + rq() * 26, dy = tr - 1 - rq() * 5;
        ctx.beginPath(); ctx.arc(dx, dy, 0.8 + rq() * 2.1, 0, TAU); ctx.fill();
      }
      ctx.fillStyle = 'rgba(10,10,10,0.55)';
      ctx.beginPath(); ctx.ellipse(-tl / 2 + 16, tr - 2, 13, 3.4, 0, 0, TAU); ctx.fill();
    } else {
      ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(-tl / 2 + tr, 0, tr - 2, Math.PI * 0.55, Math.PI * 1.45); ctx.stroke();
    }
    ctx.restore();
    /* ماسك معدني: قضيب واحد ينتهي بفكّ يمسك الأنبوبة */
    ctx.lineCap = 'round';
    var armX = Math.min(W - 8, cx + 96), armY = tubeY - 2;
    ctx.strokeStyle = '#1d2724'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(armX, armY + 10); ctx.lineTo(cx + 30, armY + 1); ctx.stroke();
    ctx.strokeStyle = '#b9c6c0'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(armX, armY + 10); ctx.lineTo(cx + 30, armY + 1); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(armX, armY + 7.6); ctx.lineTo(cx + 30, armY - 1.4); ctx.stroke();
    ctx.fillStyle = '#8d9c96';
    ctx.beginPath(); ctx.ellipse(cx + 30, armY + 1, 6, 8, 0.26, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#1d2724'; ctx.lineWidth = 1.2; ctx.stroke();
  }

  /* ------------------------- تسجيل الرسّامات ------------------------- */
  NS.matterDraw = NS.matterDraw || {};
  NS.matterDraw['naoh-hcl'] = drawNeutralisation;
  NS.matterDraw['hcl-na2co3'] = drawCarbonate;
  NS.matterDraw['agno3-nacl'] = drawPrecipitation;
  NS.matterDraw['c-o2'] = drawCharcoal;
  NS.matterDraw['ch4-full'] = function (c, t, W, H) { methaneScene(c, t, W, H, 'full'); };
  NS.matterDraw['ch4-co'] = function (c, t, W, H) { methaneScene(c, t, W, H, 'co'); };
  NS.matterDraw['ch4-soot'] = function (c, t, W, H) { methaneScene(c, t, W, H, 'soot'); };

  /* --------------------- نصوص الملاحظة المصححة + المصادر --------------------- */
  var DATA = {
    'naoh-hcl': {
      cap: 'البنفسجي ← أخضر عند التعادل ← أصفر ← أحمر',
      obs: 'محلول هيدروكسيد الصوديوم شفاف عديم اللون ويتلون بالبنفسجي مع دليل اليونيفرسال. وبإضافة الحمض تدريجيًا يتحول اللون إلى الأخضر عند نقطة التعادل، ثم إلى الأصفر فالبرتقالي، وقد يصل إلى الأحمر بزيادة الحمض.',
      src: ['book-p10', 'rsc-neutralisation']
    },
    'hcl-na2co3': {
      cap: 'فوران قوي، وماء الجير يتعكر لبني',
      obs: 'فوران قوي وفقاعات من ثاني أكسيد الكربون تتصاعد من الدورق، ويتعكر ماء الجير الرائق في الكأس ويتحول إلى لون لبني عند مرور الغاز فيه.',
      src: ['book-p10', 'oak-carbonate', 'ace-carbonate']
    },
    'agno3-nacl': {
      cap: 'راسب أبيض كثيف يستقر في القاع',
      obs: 'يتكون فورًا راسب أبيض كثيف من كلوريد الفضة يملأ المحلول كالسحابة ثم يستقر في القاع. الراسب الأبيض بيتحول بنفسجي بالضوء — شوفه في معمل الانحلال.',
      src: ['book-p11', 'rsc-silver']
    },
    'c-o2': {
      cap: 'فحم متوهج أحمر برتقالي وشرارات',
      obs: 'يتوهج الفحم بلون أحمر برتقالي ساطع داخل البرطمان، مع شرارات متطايرة ولهب صغير ملتصق بقطعة الفحم، وينتج ثاني أكسيد الكربون.',
      src: ['book-p18', 'pcc-carbon']
    },
    'ch4-full': {
      cap: 'لهب أزرق باهت وقاعدة نظيفة',
      obs: 'لهب أزرق باهت شبه شفاف (غير مضيء)، وقاعدة أنبوبة الاختبار تظل نظيفة تمامًا؛ والناتج ثاني أكسيد كربون وبخار ماء.',
      src: ['book-p18', 'book-p19', 'sr-alkanes']
    },
    'ch4-co': {
      cap: 'لهب أصفر برتقالي مضيء',
      obs: 'لهب أصفر برتقالي مضيء بدل الأزرق، وينتج أول أكسيد كربون سام عديم اللون والرائحة مع بخار الماء.',
      src: ['book-p18', 'book-p19', 'sr-alkanes']
    },
    'ch4-soot': {
      cap: 'لهب مدخّن وسخام على القاعدة',
      obs: 'لهب أصفر مدخّن، ويتكون مسحوق أسود من الكربون غير المحترق على قاعدة الأنبوبة الباردة.',
      src: ['book-p18', 'book-p19', 'sr-alkanes']
    }
  };

  var AZS_B_SOURCES = [
    { id: 'book-p10', title: 'كتاب العلوم «اكتشف وتعلم» — الصف الثالث الإعدادي الأزهري — الترم الأول 2026/2027، ص١٠ (شكل ٢٠ ألوان اليونيفرسال، شكل ٢١ تفاعل حمض مع ملح)', url: 'https://elearnningcontent.blob.core.windows.net/elearnningcontent/2026_2027/Prepratory/Prepratory3/Term1/StudentBook/Science_AR_Prp3_Tr1.pdf', type: 'الكتاب المدرسي (PDF ص١٧)' },
    { id: 'book-p11', title: 'الكتاب، ص١١ (شكل ٢٢ تفاعل الترسيب، ونص: راسب أبيض يتحول إلى البنفسجي بعد فترة من تعرضه للضوء)', url: 'https://elearnningcontent.blob.core.windows.net/elearnningcontent/2026_2027/Prepratory/Prepratory3/Term1/StudentBook/Science_AR_Prp3_Tr1.pdf', type: 'الكتاب المدرسي (PDF ص١٨)' },
    { id: 'book-p18', title: 'الكتاب، ص١٨ (شكل ٦ احتراق الفحم، شكل ٧ اللهب الأزرق والأصفر والسخام على قاعدة الأنبوبة)', url: 'https://elearnningcontent.blob.core.windows.net/elearnningcontent/2026_2027/Prepratory/Prepratory3/Term1/StudentBook/Science_AR_Prp3_Tr1.pdf', type: 'الكتاب المدرسي (PDF ص٢٥)' },
    { id: 'book-p19', title: 'الكتاب، ص١٩ (شكل ٩ الاحتراق غير التام للميثان: CO أو C)', url: 'https://elearnningcontent.blob.core.windows.net/elearnningcontent/2026_2027/Prepratory/Prepratory3/Term1/StudentBook/Science_AR_Prp3_Tr1.pdf', type: 'الكتاب المدرسي (PDF ص٢٦)' },
    { id: 'rsc-silver', title: 'RSC Education — The chemistry of silver: «immediate precipitates – white… colours of silver chloride gradually darken due to grey metallic silver»', url: 'https://edu.rsc.org/experiments/the-chemistry-of-silver/516.article', type: 'مصدر كيمياء تعليمي (الجمعية الملكية للكيمياء)' },
    { id: 'wiki-agcl', title: 'Wikipedia — Silver chloride: «grey to black or purplish coloration» under illumination', url: 'https://en.wikipedia.org/wiki/Silver_chloride', type: 'مرجع موسوعي (للتحقق من اللون البنفسجي)' },
    { id: 'rsc-neutralisation', title: 'RSC Education — Titrating sodium hydroxide with hydrochloric acid (التعادل ونقطة تغير اللون)', url: 'https://edu.rsc.org/concentration-of-solutions-and-titration/titrating-sodium-hydroxide-with-hydrochloric-acid/697.article', type: 'مصدر كيمياء تعليمي' },
    { id: 'oak-carbonate', title: 'Oak National Academy — Acid + metal carbonate: فوران و«limewater turns cloudy/milky»', url: 'https://www.thenational.academy/teachers/programmes/science-secondary-ks3/units/acids-and-bases/lessons/chemical-reactions-acid-and-metal-carbonate', type: 'منهج مدرسي' },
    { id: 'ace-carbonate', title: 'Ace Chemistry — Test for carbonate ions: تعكر ماء الجير بغاز ثاني أكسيد الكربون', url: 'https://acechemistry.co.uk/chemical-test-for-carbonate-ions/', type: 'مصدر مختبري' },
    { id: 'pcc-carbon', title: 'The combustion of carbon — الفحم يصير متوهجًا بأحمر، وفي أكسجين نقي يتكون لهب وتتناثر شرارات', url: 'https://www.physics-chemistry-class.com/chemistry/combustion-carbon.html', type: 'شرح مختبري' },
    { id: 'sr-alkanes', title: 'Science-revision — Combustion of alkanes: لهب أزرق عند فتحة هواء مفتوحة، ولهب أصفر مضيء من دقائق السخام عند إغلاقها', url: 'https://www.science-revision.co.uk/alkanes%20chemical%20properties.html', type: 'مصدر GCSE' },
    { id: 'yt-bunsen-2026', title: 'How to Light a Bunsen Burner — فيديو منشور ١١ ديسمبر ٢٠٢٦ (تحويل اللهب من الأصفر إلى الأزرق بفتحة الهواء)', url: 'https://www.youtube.com/watch?v=VS4bqOYcNhg', type: 'فيديو حديث' },
    { id: 'yt-neutral-2026', title: 'Level 1 NCEA Chemistry — Neutralisation Reactions — فيديو منشور ١٤ مايو ٢٠٢٦ (ألوان اليونيفرسال: أحمر/أصفر حمضي، أخضر متعادل، أزرق/بنفسجي قلوي)', url: 'https://www.youtube.com/watch?v=S0zJszrt2ak', type: 'فيديو حديث' },
    { id: 'yt-charcoal-2024', title: 'Clemens Kiebler — احتراق في أكسجين نقي، فيديو ٥ ديسمبر ٢٠٢٤ (توهج وشرارات)', url: 'https://www.youtube.com/watch?v=LwWhN3oIgl8', type: 'فيديو حديث' }
  ];

  /* روابط المصادر التي تظهر تحت الملاحظة داخل المعمل */
  function sourceLinks(ids) {
    var box = document.createElement('div');
    box.className = 'azs-src';
    var lab = document.createElement('span');
    lab.textContent = 'المصدر العلمي: ';
    box.appendChild(lab);
    var first = true;
    (ids || []).forEach(function (id) {
      var src = null;
      for (var i = 0; i < AZS_B_SOURCES.length; i++) if (AZS_B_SOURCES[i].id === id) src = AZS_B_SOURCES[i];
      if (!src) return;
      if (!first) box.appendChild(document.createTextNode(' · '));
      first = false;
      var a = document.createElement('a');
      a.href = src.url; a.target = '_blank'; a.rel = 'noopener';
      a.textContent = src.type;
      a.title = src.title;
      box.appendChild(a);
    });
    return box;
  }

  function injectCss() {
    if (document.getElementById('azs-matter-b-css')) return;
    var st = document.createElement('style');
    st.id = 'azs-matter-b-css';
    st.textContent = '.azs-src{font-size:11px;line-height:2;margin-top:6px;color:#6c7c74}' +
      '.azs-src a{color:#1d6b52;text-decoration:none;border-bottom:1px dotted #c8a53c;margin:0 2px}' +
      '.azs-src a:hover{color:#0c3a2d;border-bottom-style:solid}';
    document.head.appendChild(st);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', injectCss);
  else injectCss();

  NS.matterB = { version: '1.0', data: DATA, sources: AZS_B_SOURCES, draw: NS.matterDraw, sourceLinks: sourceLinks };
  if (NS.matterApply) NS.matterApply();
})();
