/* =============================================================================
   معلمة الأزهر — رسمة المواد وشاشة الدخول (طبقة بصرية فقط)
   ملف مستقل تمامًا: مفيش قراءة ولا تغيير لأي بيانات أو منطق.
   العقد مع التطبيق:
     • window.AZHAR_ART.splash()      → HTML مشهد شاشة الدخول (SVG متحرك)
     • window.AZHAR_ART.tile(id)      → SVG مادة واحدة جوه البلاطة
     • window.AZHAR_ART.tileColor(i)  → لون بلاطة متسق مع الثيم الحالي
     • AZHAR_ART.mount(view)          → يزرع الرسوم في الشاشة الحالية (idempotent)
   كل الرسم SVG مدمج هنا، فمفيش ملف صورة ولا رابط شبكة، والتطبيق أوفلاين.
   ============================================================================= */
(function () {
  "use strict";

  /* ---------- 1) لوحة ألوان البلاطات لكل ثيم ---------- */
  /* ألوان غامقة بما يكفي لنص أبيض فوقها، وكلها من عائلة الثيم نفسه */
  var PALETTES = {
    classic:  ["#0F4A38", "#1A6B52", "#7C5E2A", "#2F7D5D", "#0C5B4A", "#6B4A2E", "#146B57", "#8A3F55"],
    rose:     ["#C2185B", "#AD1457", "#8E24AA", "#D81B60", "#7B1FA2", "#A93A6B", "#C35A7B", "#8C2E56"],
    blush:    ["#CF3A26", "#B23A5B", "#D9644A", "#8E3B4E", "#C25A3A", "#A8432F", "#D96B7A", "#9C3A46"],
    lavender: ["#7C4DFF", "#6A3FC0", "#5E35B1", "#8E5CF0", "#8A63D2", "#6F4BB5", "#9C6BD8", "#54379B"],
    mint:     ["#008E7C", "#0B7A6B", "#127F72", "#1E8C7E", "#0FA88E", "#2AA79B", "#3A8E7E", "#17706A"],
    peach:    ["#C25509", "#A9542F", "#B84A2E", "#C96A4A", "#8E4A3A", "#D9756F", "#B0623A", "#A34A38"],
    sky:      ["#0369A1", "#075985", "#0E7490", "#1E6FA8", "#0284C7", "#155E8C", "#2A6E9E", "#0B4F72"],
    night:    ["#3B2E6B", "#2E3A63", "#4A2F63", "#1F4A5C", "#5B3163", "#2B3F5E", "#6A3A5C", "#24504A"],
    contrast: ["#000000", "#111111", "#222222", "#1A1A1A", "#000000", "#262626", "#0D0D0D", "#1F1F1F"],
    win10:    ["#0078D7", "#0F7B6C", "#4A3F8F", "#106EBE", "#005A9E", "#2D6E8C", "#1E5FA8", "#3A6EA5"],
    win7:     ["#1F5C99", "#2E6FA8", "#1B4F86", "#3D7A8C", "#2A6C9E", "#4A5E9E", "#356FA0", "#255E8C"]
  };
  function themeId() {
    var t = document.documentElement.getAttribute("data-theme");
    return PALETTES[t] ? t : "classic";
  }
  function tileColor(i) {
    var p = PALETTES[themeId()];
    return p[(i || 0) % p.length];
  }

  /* ---------- 2) رسم المواد: خط واحد، سماكة واحدة، لكل مادة شكلها ---------- */
  var ART = {
    fiqh:
      '<path class="ln" d="M50 22v52M39 82h22M44 74h12"/>' +
      '<path class="ln" d="M24 32h52"/><path class="ln-s" d="M24 32 18 45M24 32l6 13M76 32 70 45M76 32l6 13"/>' +
      '<path class="fl fl-a" d="M16 45h16a8 8 0 0 1-16 0Z"/><path class="fl fl-a" d="M68 45h16a8 8 0 0 1-16 0Z"/>' +
      '<circle class="fl fl-b" cx="50" cy="30" r="3.6"/>' +
      '<path class="fl-b" d="M80 14a7 7 0 1 0 0 11 8.5 8.5 0 0 1 0-11Z"/>',
    arabic1:
      '<path class="ln" d="M28 76 64 24l10 7-36 52-11 3Z"/><path class="ln-s" d="M64 24l10 7"/>' +
      '<path class="ln" d="M26 82c8-4 14-4 22 0"/>' +
      '<path class="fl fl-a" d="M34 64c6-2 12 0 14 5-6 3-12 1-14-5Z"/>' +
      '<circle class="fl fl-b" cx="74" cy="76" r="5"/><path class="ln-s" d="M74 71v10"/>',
    arabic2:
      '<path class="ln" d="M50 44c-9-6-19-7-27-4v32c8-3 18-2 27 4 9-6 19-7 27-4V40c-8-3-18-2-27 4Z"/>' +
      '<path class="ln-s" d="M50 44v32M32 50h11M32 58h11"/>' +
      '<path class="fl fl-b" d="M72 18c9 3 12 12 7 19-4 6-11 7-15 4 0-9 3-17 8-23Z"/>' +
      '<path class="ln" d="M72 18c9 3 12 12 7 19-4 6-11 7-15 4 0-9 3-17 8-23Z"/>' +
      '<path class="ln-s" d="M79 22c-3 8-6 14-11 18"/>',
    osoul1:
      '<path class="ln" d="M24 82h52"/><path class="ln" d="M34 82V50h32v32"/>' +
      '<path class="ln" d="M34 50c0-10 7-17 16-17s16 7 16 17"/>' +
      '<path class="fl fl-a" d="M36 50c0-9 6-15 14-15s14 6 14 15Z"/>' +
      '<path class="ln" d="M45 82V66a5 5 0 0 1 10 0v16"/>' +
      '<path class="ln-s" d="M36 62h6M58 62h6"/><path class="fl fl-b" d="M50 20l1.8 4.6 4.6 1.8-4.6 1.8L50 33l-1.8-4.8-4.6-1.8 4.6-1.8Z"/>',
    osoul2:
      '<path class="ln" d="M50 38c-8-6-18-7-26-4v34c8-3 18-2 26 4 8-6 18-7 26-4V34c-8-3-18-2-26 4Z"/>' +
      '<path class="ln-s" d="M50 38v34M32 46h12M32 56h12M56 46h12M56 56h12"/>' +
      '<path class="fl fl-b" d="M50 12l2.6 6.4 6.4 2.6-6.4 2.6L50 30l-2.6-6.4L41 21l6.4-2.6Z"/>' +
      '<circle class="ln-s" cx="22" cy="24" r="2.6"/><circle class="ln-s" cx="78" cy="24" r="2.6"/>',
    science:
      '<path class="ln" d="M42 20h16v16l14 26c3 6-1 12-8 12H36c-7 0-11-6-8-12l14-26Z"/>' +
      '<path class="ln-s" d="M38 62h24"/><path class="fl fl-a" d="M44 56h12l6 11H38Z"/>' +
      '<circle class="fl fl-b" cx="50" cy="66" r="2.6"/><circle class="fl fl-b" cx="57" cy="72" r="2"/>' +
      '<ellipse class="ln-s" cx="50" cy="46" rx="26" ry="9" transform="rotate(-18 50 46)"/>' +
      '<circle class="ln" cx="50" cy="46" r="2.4"/>',
    social:
      '<circle class="ln" cx="48" cy="48" r="26"/><path class="ln-s" d="M22 48h52M48 22c10 9 10 43 0 52M48 22c-10 9-10 43 0 52"/>' +
      '<path class="fl fl-a" d="M48 30c8 0 13 6 13 13s-9 12-13 20c-4-8-13-13-13-20s5-13 13-13Z"/>' +
      '<circle class="fl fl-b" cx="48" cy="43" r="4.4"/>',
    math:
      '<path class="ln" d="M30 24h40v52H30Z"/><path class="fl fl-a" d="M35 29h30v12H35Z"/>' +
      '<path class="ln-s" d="M38 35h24"/>' +
      '<path class="ln" d="M38 50h6M47 50h6M56 50h6M38 60h6M47 60h6M56 60h6M38 70h6M47 70h6M56 70h6"/>' +
      '<path class="fl fl-b" d="M80 30l2.4 6 6 2.4-6 2.4L80 47l-2.4-6.2-6-2.4 6-2.4Z"/>',
    english:
      '<path class="ln" d="M26 72V34c0-4 3-7 7-7h34c4 0 7 3 7 7v38"/>' +
      '<path class="ln" d="M26 72h48"/><path class="ln-s" d="M40 62l10-26 10 26M44 54h12"/>' +
      '<path class="fl fl-a" d="M72 22h10a6 6 0 0 1 6 6v6a6 6 0 0 1-6 6h-6l-4 5v-5h0a6 6 0 0 1-6-6v-6a6 6 0 0 1 6-6Z"/>',
    culture:
      '<circle class="ln" cx="50" cy="20" r="3.4"/><path class="ln" d="M50 23v8"/>' +
      '<path class="ln" d="M38 31h24l-2 8H40Z"/>' +
      '<path class="fl fl-b" d="M40 39h20l4 26H36Z"/>' +
      '<path class="ln" d="M40 39h20l4 26H36Z"/><path class="ln-s" d="M50 39v26M43 39l-2 26M57 39l2 26"/>' +
      '<path class="ln" d="M36 65h28l-3 9H39Z"/><path class="ln-s" d="M50 74v8M42 82h16"/>',
    quran:
      '<path class="ln" d="M50 34c-8-5-17-6-25-3v30c8-3 17-2 25 3 8-5 17-6 25-3V31c-8-3-17-2-25 3Z"/>' +
      '<path class="ln-s" d="M50 34v30"/><path class="ln" d="M28 82 42 66M72 82 58 66"/><path class="ln-s" d="M34 76h32"/>' +
      '<path class="fl fl-b" d="M50 14l2.4 6 6 2.4-6 2.4L50 31l-2.4-6.2-6-2.4 6-2.4Z"/>',
    tajweed:
      '<path class="ln" d="M50 38c-8-6-18-7-26-4v34c8-3 18-2 26 4 8-6 18-7 26-4V34c-8-3-18-2-26 4Z"/>' +
      '<path class="ln-s" d="M50 38v34"/>' +
      '<circle class="fl fl-b" cx="38" cy="50" r="2.2"/><circle class="fl fl-b" cx="62" cy="50" r="2.2"/>' +
      '<path class="ln-s" d="M32 60h12M56 60h12M44 30h12"/>' +
      '<path class="ln" d="M26 20h10M70 20h10"/>',
    computer:
      '<path class="ln" d="M28 30h44v32H28Z"/><path class="ln-s" d="M34 36h32"/>' +
      '<path class="ln" d="M20 66h60l5 10H15Z"/><path class="ln-s" d="M42 71h16"/>' +
      '<path class="fl fl-b" d="M50 42l2.2 5.4 5.4 2.2-5.4 2.2L50 58l-2.2-6.2-5.4-2.2 5.4-2.2Z"/>' +
      '<path class="fl fl-b" d="M78 20l1.8 4.4 4.4 1.8-4.4 1.8L78 32l-1.8-4-4.4-1.8 4.4-1.8Z"/>',
    art:
      '<path class="ln" d="M56 26c14 2 24 12 24 24 0 8-6 12-12 12h-6c-4 0-6 3-4 6 2 4 0 8-6 8-16 0-28-12-28-26s12-26 28-26Z"/>' +
      '<circle class="fl fl-a" cx="40" cy="40" r="5"/><circle class="fl fl-b" cx="56" cy="34" r="4.4"/>' +
      '<circle class="fl fl-c" cx="34" cy="56" r="4.4"/><circle class="fl fl-b" cx="52" cy="54" r="3.6"/>' +
      '<path class="ln" d="M82 14 60 46"/><path class="fl fl-a" d="M82 14l6-4-2 7Z"/>',
    advanced:
      '<path class="ln" d="M50 20l7.4 15.6L74 38l-12 12 3 17-15-8.4L35 67l3-17L26 38l16.6-2.4Z"/>' +
      '<path class="fl fl-b" d="M50 34l3.6 7.6 8 1.2-5.8 5.8 1.4 8.2L50 52.6 42.8 56.8l1.4-8.2-5.8-5.8 8-1.2Z"/>' +
      '<path class="ln-s" d="M22 82c6-6 16-6 22 0M56 82c6-6 16-6 22 0"/>',
    /* مادة مش معروفة: وردة صغيرة */
    _default:
      '<path class="ln" d="M50 44c0-6 5-10 10-8s6 9 1 12-12 1-13-5 5-13 13-12"/>' +
      '<path class="ln" d="M50 52v26"/><path class="fl fl-c" d="M50 64c-8 0-13-4-15-10 8-2 13 2 15 10Z"/>' +
      '<path class="fl fl-c" d="M50 72c8 0 13-4 15-10-8-2-13 2-15 10Z"/>'
  };

  function svg(inner, cls, box) {
    return '<svg viewBox="' + (box || "0 0 100 100") + '" class="' + (cls || "azart") +
      '" aria-hidden="true" focusable="false">' + inner + "</svg>";
  }

  /* ---------- 3) مشهد الدراسة (شريط الرئيسية) ---------- */
  var STUDY =
    '<path class="ln-s" d="M16 114h208"/>' +
    /* مزهرية وورد */
    '<g class="azart-sway">' +
      '<path class="ln" d="M31 100c0-10-3-16-8-20M31 100c2-10 7-15 12-17"/>' +
      '<path class="fl fl-a" d="M23 80c-1-6 4-10 8-9 4 1 6 5 4 9-2 4-11 4-12 0Z"/>' +
      '<path class="fl fl-c" d="M45 84c-5 1-9-2-9-6 0-4 4-6 7-4 3 2 6 9 2 10Z"/>' +
      '<path class="fl fl-b" d="M31 96c-5 0-8-3-8-7 0-3 4-5 6-3 3 2 5 10 2 10Z"/>' +
      '<path class="ln" d="M22 100h18l-3 14H25Z"/><path class="fl fl-b" d="M22 100h18l-3 14H25Z"/>' +
    '</g>' +
    /* كتب متراكمة */
    '<path class="ln" d="M56 114v-9h58v9Z"/><path class="fl fl-a" d="M56 114v-9h58v9Z"/>' +
    '<path class="ln-s" d="M62 109h46"/>' +
    '<path class="ln" d="M60 105v-8h50v8Z"/><path class="fl fl-c" d="M60 105v-8h50v8Z"/>' +
    '<path class="ln-s" d="M66 101h38"/>' +
    '<path class="ln" d="M64 97v-8h42v8Z"/><path class="fl fl-b" d="M64 97v-8h42v8Z"/>' +
    /* قطة نايمة على الكتب */
    '<path class="fl fl-a" d="M74 89c0-11 10-16 20-16s20 5 20 16Z"/>' +
    '<path class="ln" d="M74 89c0-11 10-16 20-16s20 5 20 16"/>' +
    '<circle class="fl fl-b" cx="80" cy="82" r="8"/>' +
    '<path class="ln" d="M80 74a8 8 0 1 0 0 16 8 8 0 0 0 0-16Z"/>' +
    '<path class="ln" d="M73 76l-2-7 6 3M87 76l2-7-6 3"/>' +
    '<path class="ln-s" d="M75 82h4M82 82h4"/>' +
    '<path class="ln" d="M110 88c9 0 12 5 6 9"/>' +
    /* مصحف مفتوح */
    '<path class="fl fl-c" d="M140 94c8-5 17-5 25 0v20c-8-5-17-5-25 0Z"/>' +
    '<path class="fl fl-c" d="M190 94c-8-5-17-5-25 0v20c8-5 17-5 25 0Z"/>' +
    '<path class="ln" d="M140 94c8-5 17-5 25 0v20c-8-5-17-5-25 0Z"/>' +
    '<path class="ln" d="M190 94c-8-5-17-5-25 0v20c8-5 17-5 25 0Z"/>' +
    '<path class="ln-s" d="M165 94v20M147 100h11M172 100h11"/>' +
    /* كوب شاي */
    '<g class="azart-float">' +
      '<path class="ln" d="M200 100h20v9a7 7 0 0 1-7 5h-6a7 7 0 0 1-7-5Z"/>' +
      '<path class="fl fl-b" d="M200 100h20v9a7 7 0 0 1-7 5h-6a7 7 0 0 1-7-5Z"/>' +
      '<path class="ln-s" d="M220 103c4 0 5 6 0 7"/>' +
      '<path class="ln-s" d="M207 94c-3-3-3-6 0-9M214 94c-3-3-3-6 0-9"/>' +
    '</g>' +
    '<g class="azart-sparkles"><g class="azart-tw">' +
      '<path class="fl fl-b" d="M122 36l2.6 6.4 6.4 2.6-6.4 2.6L122 54l-2.6-6.4L113 45l6.4-2.6Z"/>' +
    '</g><g class="azart-tw">' +
      '<path class="fl fl-a" d="M40 40l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z"/>' +
    '</g><g class="azart-tw">' +
      '<path class="fl fl-c" d="M206 30l1.8 4.4 4.4 1.8-4.4 1.8L206 42l-1.8-4-4.4-1.8 4.4-1.8Z"/>' +
    '</g></g>';

  /* ---------- 4) مشهد شاشة الدخول: عقد + فانوس + ورد + مصحف ---------- */
  var SPLASH =
    '<path class="ln azart-draw" style="--len:1180" d="M60 418V150C60 92 190 26 280 26c90 0 220 66 220 124v268"/>' +
    '<path class="ln-s azart-draw" style="--len:1000" d="M110 418V158c0-46 90-96 170-108 80 12 170 62 170 108v260"/>' +
    '<path class="ln-s azart-draw" style="--len:490" d="M36 418h488"/>' +
    '<g class="azart-in" style="animation-delay:.30s">' +
      '<path class="ln" d="M280 26v36"/>' +
      '<path class="fl fl-b" d="M268 62h24l-4 26h-16Z"/>' +
      '<path class="ln" d="M268 62h24l-4 26h-16Z"/><path class="ln-s" d="M280 62v26M274 75h12"/>' +
      '<path class="ln" d="M273 88h14l-3 8h-8Z"/><circle class="fl fl-b" cx="280" cy="100" r="3"/>' +
    '</g>' +
    '<g class="azart-in" style="animation-delay:.45s">' +
      '<path class="ln-s" d="M178 344c10-12 24-14 32-4 6-12 20-16 28-6"/>' +
      '<path class="fl fl-a" d="M176 340c-1-6 4-11 9-10 5 1 8 6 6 10-3 5-14 4-15 0Z"/>' +
      '<path class="fl fl-a" d="M232 330c-2-6 1-11 6-12 5-1 9 3 9 8 0 6-11 9-15 4Z"/>' +
      '<path class="fl fl-c" d="M206 352c-8 1-13-4-12-9 1-5 7-8 11-5 4 3 7 13 1 14Z"/>' +
      '<path class="ln-s" d="M382 344c-10-12-24-14-32-4-6-12-20-16-28-6"/>' +
      '<path class="fl fl-a" d="M384 340c1-6-4-11-9-10-5 1-8 6-6 10 3 5 14 4 15 0Z"/>' +
      '<path class="fl fl-c" d="M354 352c8 1 13-4 12-9-1-5-7-8-11-5-4 3-7 13-1 14Z"/>' +
    '</g>' +
    '<g class="azart-in" style="animation-delay:.60s">' +
      '<path class="fl fl-b" d="M186 100l3 7.4 7.4 3-7.4 3-3 7.4-3-7.4-7.4-3 7.4-3Z"/>' +
      '<path class="fl fl-b" d="M398 150l2.6 6.4 6.4 2.6-6.4 2.6-2.6 6.4-2.6-6.4-6.4-2.6 6.4-2.6Z"/>' +
      '<circle class="fl hl" cx="40" cy="250" r="2.6"/><circle class="fl hl" cx="522" cy="296" r="2.2"/>' +
      '<circle class="fl hl" cx="280" cy="392" r="2"/>' +
    '</g>';

  function splashScene() {
    var petals = "";
    for (var i = 0; i < 7; i++) {
      var left = 12 + i * 12, delay = (i * 0.26).toFixed(2), top = 55 + (i % 4) * 9;
      petals += '<span class="azart-petal" style="inset-inline-start:' + left + '%;top:' + top + '%;animation-delay:' + delay + 's"></span>';
    }
    return '<div class="azart-splash-scene" aria-hidden="true">' +
      '<div class="azart-splash-glow2"></div>' +
      '<div class="azart-splash-arch">' + svg(SPLASH, "azart", "0 0 560 430") + "</div>" +
      '<div class="azart-splash-petals">' + petals + "</div>" +
    "</div>";
  }

  /* ---------- 5) شريط الترحيب ---------- */
  function bannerHtml() {
    var name = "";
    try { name = (window.CONFIG && CONFIG.studentName) || ""; } catch (e) {}
    name = String(name).trim() || "أروي";
    var petals = "";
    for (var i = 0; i < 4; i++) {
      petals += '<span class="azart-petal" style="inset-inline-start:' + (18 + i * 21) + '%;bottom:6%"></span>';
    }
    return '<div class="azart-banner" data-azart-banner>' +
      '<div class="azart-banner-art azart">' + svg(STUDY, "azart", "0 0 240 130") + "</div>" +
      '<div class="azart-banner-body">' +
        '<div class="azart-banner-hi">معلمة الأزهر · الصف الثالث الإعدادي</div>' +
        '<div class="azart-banner-name">أهلاً يا <em>' + name + "</em></div>" +
        '<div class="azart-banner-line">اختاري مادة من البلاطات، وكل يوم خطوة صغيرة بتفرق.</div>' +
      "</div>" +
      '<div class="azart-banner-vine" aria-hidden="true"></div>' +
      '<div class="azart-banner-petals" aria-hidden="true">' + petals + "</div>" +
    "</div>";
  }

  /* ---------- 6) الزرع في الشاشة (idempotent: مفيش تكرار) ---------- */
  function subjectName(id) {
    var subs = window.SUBJECTS || [];
    for (var i = 0; i < subs.length; i++) if (subs[i] && subs[i].id === id) return subs[i].name || "";
    return "";
  }
  function subjectIcon(id) {
    var subs = window.SUBJECTS || [];
    for (var i = 0; i < subs.length; i++) if (subs[i] && subs[i].id === id) return subs[i].icon || "◆";
    return "◆";
  }

  function mountTiles(view) {
    var tiles = view.querySelectorAll(".azh-tile[data-tile]");
    for (var i = 0; i < tiles.length; i++) {
      var el = tiles[i];
      if (el.querySelector(".azart-tile-art")) continue;
      var id = el.getAttribute("data-tile");
      var span = document.createElement("span");
      span.className = "azart-tile-art azart";
      span.setAttribute("aria-hidden", "true");
      span.innerHTML = svg(ART[id] || ART._default);
      el.appendChild(span);
    }
  }

  function mountBanner(view) {
    if (!view.querySelector(".azh-tiles")) return;
    if (view.querySelector("[data-azart-banner]")) return;
    var board = view.querySelector(".azh-board-head");
    var wrap = document.createElement("div");
    wrap.innerHTML = bannerHtml();
    var node = wrap.firstChild;
    if (board && board.parentNode === view) view.insertBefore(node, board);
    else view.insertBefore(node, view.firstChild);
  }

  function mountSubjectCards(view) {
    var cards = view.querySelectorAll(".subj-card[data-subject], .subj-card[data-quiz]");
    for (var i = 0; i < cards.length; i++) {
      var el = cards[i];
      if (el.querySelector(".azart-card-art")) continue;
      var id = el.getAttribute("data-subject") || el.getAttribute("data-quiz") || "";
      var span = document.createElement("span");
      span.className = "azart-card-art azart";
      span.setAttribute("aria-hidden", "true");
      span.innerHTML = svg(ART[id] || ART._default);
      el.appendChild(span);
    }
  }

  function mountSubjectHead(view) {
    var route = (location.hash || "").slice(1);
    if (route.indexOf("subject:") !== 0) return;
    if (view.querySelector("[data-azart-head]")) return;
    var id = route.slice(8);
    var name = subjectName(id);
    if (!name) return;
    var head = document.createElement("div");
    head.className = "azart-subject-head";
    head.setAttribute("data-azart-head", "1");
    head.innerHTML =
      '<div class="azart-head-art azart" aria-hidden="true">' + svg(ART[id] || ART._default) + "</div>" +
      '<div class="azart-head-body"><div class="azart-head-title">' + name + "</div>" +
      '<div class="azart-head-sub">خطوة صغيرة كل يوم، وبكرة أسهل.</div></div>';
    view.insertBefore(head, view.firstChild);
  }

  function mountEmptyArt(view) {
    var empties = view.querySelectorAll(".empty");
    for (var i = 0; i < empties.length; i++) {
      var el = empties[i];
      if (el.querySelector(".azart-empty-art")) continue;
      var span = document.createElement("div");
      span.className = "azart-empty-art azart";
      span.setAttribute("aria-hidden", "true");
      span.innerHTML = svg(
        '<path class="ln" d="M50 34c-7-5-16-6-23-3v28c7-3 16-2 23 3 7-5 16-6 23-3V31c-7-3-16-2-23 3Z"/>' +
        '<path class="ln-s" d="M50 34v28M32 42h11M32 50h11M57 42h11M57 50h11"/>' +
        '<path class="fl fl-b" d="M50 12l2.4 6 6 2.4-6 2.4L50 29l-2.4-6.2-6-2.4 6-2.4Z"/>',
        "azart", "0 0 100 70");
      el.insertBefore(span, el.firstChild);
    }
  }

  function mount(view) {
    if (!view) return;
    mountBanner(view);
    mountTiles(view);
    mountSubjectCards(view);
    mountSubjectHead(view);
    mountEmptyArt(view);
  }

  var pending = null;
  function observe() {
    var view = document.getElementById("view");
    if (!view || view.getAttribute("data-azart-watch")) return;
    view.setAttribute("data-azart-watch", "1");
    new MutationObserver(function () {
      if (pending) clearTimeout(pending);
      pending = setTimeout(function () { mount(view); }, 70);
    }).observe(view, { childList: true });
    mount(view);
  }

  window.AZHAR_ART = {
    splash: splashScene,
    banner: bannerHtml,
    tile: function (id) { return svg(ART[id] || ART._default); },
    tileColor: tileColor,
    palette: function () { return PALETTES[themeId()].slice(); },
    mount: mount
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", observe);
  else observe();
})();
