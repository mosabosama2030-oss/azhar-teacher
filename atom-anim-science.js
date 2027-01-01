/* =====================================================================
   بناء الذرة — أنيميشن الطبقة الأولى: النواة والمدارات والإلكترونات
   ملف مستقل: لا مكتبات خارجية، لا شبكة، ولا يلمس أي ملف من ملفات المحرك.
   الاستخدام عند الدمج:
     <script src="atom-anim-science.js"></script>
     <div data-science-lab="atom-anim-science"></div>
   أو بالنداء المباشر:  AzharScience.mount(el, 'atom-anim-science')

   المصادر:
   - عناصر الوحدة الأولى (٢١ عنصرًا) وأسماؤها ورموزها: كتاب العلوم
     «اكتشف وتعلم» — الصف الثالث الإعدادي — الترم الأول ٢٠٢٦/٢٠٢٧،
     متسلسلة النشاط الكيميائي شكل (١٢) ص٦.
   - الأعداد الذرية والتوزيع الإلكتروني: PubChem Periodic Table
     https://pubchem.ncbi.nlm.nih.gov/rest/pug/periodictable/CSV
     (اتأكدت من الـ٢١ عنصر واحد واحد: مجموع إلكترونات المدارات = العدد الذري).
   - قاعدة ٢، ٨، ٨ اللي في الكتاب بتمشي لحد الكالسيوم (٢٠) وبتطابق التوزيع
     الحقيقي. العناصر الأثقل من كده سعتها الحقيقية ١٨ و٣٢ في المدارين
     M وN، وده اللي معروض (مجموع الإلكترونات بيفضل = العدد الذري).
   ===================================================================== */
(function () {
  'use strict';
  var NS = (window.AzharScience = window.AzharScience || { labs: {}, widgets: {} });
  if (!NS.labs) NS.labs = {};

  var ID = 'atom-anim-science';

  /* ------------------------------ البيانات ------------------------------ */
  /* shells = عدد إلكترونات كل مدار من الداخل للخارج (K, L, M, N, O, P)
     mass = العدد الكتلي لأشهر نظير (للنيوترونات في الرسم بس) */
  var ELEMENTS = [
    { sym: 'H',  ar: 'هيدروجين', Z: 1,  shells: [1],                     mass: 1   },
    { sym: 'Li', ar: 'ليثيوم',   Z: 3,  shells: [2, 1],                  mass: 7   },
    { sym: 'C',  ar: 'كربون',    Z: 6,  shells: [2, 4],                  mass: 12  },
    { sym: 'O',  ar: 'أكسجين',   Z: 8,  shells: [2, 6],                  mass: 16  },
    { sym: 'Na', ar: 'صوديوم',   Z: 11, shells: [2, 8, 1],               mass: 23  },
    { sym: 'Mg', ar: 'ماغنسيوم', Z: 12, shells: [2, 8, 2],               mass: 24  },
    { sym: 'Al', ar: 'ألومنيوم', Z: 13, shells: [2, 8, 3],               mass: 27  },
    { sym: 'S',  ar: 'كبريت',    Z: 16, shells: [2, 8, 6],               mass: 32  },
    { sym: 'Cl', ar: 'كلور',     Z: 17, shells: [2, 8, 7],               mass: 35  },
    { sym: 'K',  ar: 'بوتاسيوم', Z: 19, shells: [2, 8, 8, 1],            mass: 39  },
    { sym: 'Ca', ar: 'كالسيوم',  Z: 20, shells: [2, 8, 8, 2],            mass: 40  },
    { sym: 'Fe', ar: 'حديد',     Z: 26, shells: [2, 8, 14, 2],           mass: 56  },
    { sym: 'Cu', ar: 'نحاس',     Z: 29, shells: [2, 8, 18, 1],           mass: 64  },
    { sym: 'Zn', ar: 'خارصين',   Z: 30, shells: [2, 8, 18, 2],           mass: 65  },
    { sym: 'Ag', ar: 'فضة',      Z: 47, shells: [2, 8, 18, 18, 1],       mass: 108 },
    { sym: 'Sn', ar: 'قصدير',    Z: 50, shells: [2, 8, 18, 18, 4],       mass: 119 },
    { sym: 'Ba', ar: 'باريوم',   Z: 56, shells: [2, 8, 18, 18, 8, 2],    mass: 137 },
    { sym: 'Pt', ar: 'بلاتين',   Z: 78, shells: [2, 8, 18, 32, 17, 1],   mass: 195 },
    { sym: 'Au', ar: 'ذهب',      Z: 79, shells: [2, 8, 18, 32, 18, 1],   mass: 197 },
    { sym: 'Hg', ar: 'زئبق',     Z: 80, shells: [2, 8, 18, 32, 18, 2],   mass: 201 },
    { sym: 'Pb', ar: 'رصاص',     Z: 82, shells: [2, 8, 18, 32, 18, 4],   mass: 207 }
  ];
  var SHELL = ['K', 'L', 'M', 'N', 'O', 'P'];

  /* الشرح: نص الكابشن + مدة ملف الصوت بتاعه (من audio/atom/nX.mp3) */
  var NARR = [
    { id: 'n1', dur: 4.52, text: 'تعالى نبني ذرّة ماغنسيوم مع بعض، خطوة خطوة. جاهز؟' },
    { id: 'n2', dur: 5.68, text: 'شوف النص ده… ده النواة، وفيها بروتونات ونيوترونات.' },
    { id: 'n3', dur: 4.60, text: 'عدد البروتونات هنا اتناشر، وده بنسميه العدد الذري.' },
    { id: 'n4', dur: 6.44, text: 'حوالين النواة فيه مدارات، زي أدوار عمارة. الإلكترونات ساكنة في الأدوار دي.' },
    { id: 'n5', dur: 4.48, text: 'الدور الأول بياخد إلكترونين بس. شوفهم وهما بيدخلوا.' },
    { id: 'n6', dur: 4.64, text: 'الدور التاني أوسع، بياخد تمانية. عدّ معايا وهما بينطّوا جوه.' },
    { id: 'n7', dur: 6.56, text: 'فاضل إتنين، بيدخلوا الدور التالت. يبقى ٢ و٨ و٢.' },
    { id: 'n8', dur: 5.44, text: 'خلاص، الذرّة كاملة: اتناشر إلكترون حوالين اتناشر بروتون.' },
    { id: 'n9', dur: 3.32, text: 'دوس على أي إلكترون، وقوللي هو في أنهي دور.' },
    { id: 'n10', dur: 5.36, text: 'تعالى نبعد شوية… لو الذرات دي اتلمّت مع بعض، إيه اللي يحصل؟' },
    { id: 'n11', dur: 6.00, text: 'الماغنسيوم لمّا يحرق في الهوا، بيدّي شعاع أبيض ساطع. زي لمبة قوية.' },
    { id: 'n12', dur: 4.92, text: 'وبعد ما يخلص، بيفضل مسحوق أبيض: أكسيد الماغنسيوم.' },
    { id: 'n13', dur: 4.56, text: 'اللون الأبيض ده مش ديكور… ده الناتج نفسه اللي اتعمل.' }
  ];
  var TL = (function () {
    var t = 0, i;
    for (i = 0; i < NARR.length; i++) { NARR[i].start = t; t += NARR[i].dur; }
    return {
      total: t * 1000,
      fillFrom: NARR[4].start * 1000,   /* n5: بداية دخول الإلكترونات */
      fillTo: NARR[7].start * 1000,     /* n8: الذرة كاملة */
      clusterFrom: NARR[9].start * 1000,/* n10: الكاميرا تبعد */
      colorFrom: NARR[11].start * 1000, /* n12: التحوّل اللوني */
      colorDur: NARR[11].dur * 1000
    };
  })();
  var AUDIO_BASE = 'assets/audio/atom/';
  var NARR_EL = 'Mg';   /* الشرح مكتوب لعنصر الماغنسيوم — الاسم والرمز والعدد لازم يطابقوه */

  function E(sym) {
    for (var i = 0; i < ELEMENTS.length; i++) if (ELEMENTS[i].sym === sym) return ELEMENTS[i];
    return ELEMENTS[4];
  }
  function ar(n) {
    var d = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
    return String(n).replace(/\d/g, function (x) { return d[+x]; });
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function plEl(n) { return n === 1 ? 'إلكترون واحد' : n === 2 ? 'إلكترونين' : (n <= 10 ? ar(n) + ' إلكترونات' : ar(n) + ' إلكترون'); }
  function plOrb(n) { return n === 1 ? 'مدار واحد' : n === 2 ? 'مدارين' : (n <= 10 ? ar(n) + ' مدارات' : ar(n) + ' مدار'); }
  function h(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }
  function rngFor(seed) {
    var s = 2166136261;
    for (var i = 0; i < seed.length; i++) { s ^= seed.charCodeAt(i); s = (s * 16777619) >>> 0; }
    return function () {
      s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0;
      return s / 4294967296;
    };
  }

  /* --------------------------------- CSS --------------------------------- */
  var CSS = [
    '.an-atom{--em:#0c3a2d;--em2:#15523f;--em3:#1d6b52;--gold:#c8a53c;--gold2:#efdca6;--cream:#f7f4ec;',
    '--paper:#fff;--ink:#12211b;--muted:#6c7c74;--line:#e6e1d3;--ok:#2f7d5d;',
    'color:var(--ink);background:var(--paper);border:1px solid var(--line);border-radius:22px;padding:14px;',
    'font-family:inherit;direction:rtl;}',
    '.an-atom *{box-sizing:border-box;}',
    '.an-atom-head{display:flex;align-items:center;gap:10px;margin:0 0 10px;}',
    '.an-atom-logo{width:38px;height:38px;border-radius:12px;background:linear-gradient(160deg,var(--em),#0a2f25);',
    'display:flex;align-items:center;justify-content:center;color:var(--gold);font-weight:800;font-size:15px;flex:0 0 auto;}',
    '.an-atom-title{font-size:17px;font-weight:800;color:var(--em);line-height:1.25;}',
    '.an-atom-sub{font-size:11px;color:var(--muted);margin-top:2px;}',
    '.an-atom-strip{display:flex;gap:6px;overflow-x:auto;padding:2px 0 8px;-webkit-overflow-scrolling:touch;',
    '-webkit-mask-image:linear-gradient(to left,rgba(0,0,0,0) 0,#000 14px,#000 calc(100% - 14px),rgba(0,0,0,0) 100%);',
    'mask-image:linear-gradient(to left,rgba(0,0,0,0) 0,#000 14px,#000 calc(100% - 14px),rgba(0,0,0,0) 100%);}',
    '.an-atom-strip::-webkit-scrollbar{height:0;}',
    '.an-atom-el{flex:0 0 auto;width:52px;padding:6px 2px;border:1px solid var(--line);background:var(--cream);',
    'border-radius:12px;cursor:pointer;font-family:inherit;text-align:center;transition:.14s;}',
    '.an-atom-el .s{display:block;font-size:14px;font-weight:800;color:var(--em);direction:ltr;unicode-bidi:isolate;line-height:1.1;}',
    '.an-atom-el .a{display:block;font-size:8.5px;color:var(--muted);margin-top:2px;line-height:1.2;}',
    '.an-atom-el:hover{border-color:var(--gold);background:#fdf8e9;}',
    '.an-atom-el.on{background:var(--em);border-color:var(--em);}',
    '.an-atom-el.on .s{color:var(--gold2);} .an-atom-el.on .a{color:#b9d3c7;}',
    '.an-atom-el.extra{border-style:dashed;background:transparent;}',
    '.an-atom-el.extra.on{background:var(--em);border-style:solid;}',
    '.an-atom-sep{flex:0 0 auto;width:1px;align-self:stretch;margin:4px 3px;background:var(--line);}',
    '.an-atom-note{display:none;margin:7px 2px 0;padding:6px 10px;border-radius:10px;background:#fdf8e9;',
    'border:1px solid #ecdfb8;color:#7a6520;font-size:11px;line-height:1.55;text-align:center;}',
    '.an-atom-note.on{display:block;}',
    '.an-atom-now{display:flex;align-items:baseline;gap:8px;justify-content:center;margin:2px 0 4px;flex-wrap:wrap;}',
    '.an-atom-now b{font-size:16px;color:var(--em);}',
    '.an-atom-now .sym{font-size:13px;font-weight:800;color:var(--gold);direction:ltr;unicode-bidi:isolate;}',
    '.an-atom-now .z{font-size:11px;color:var(--muted);}',
    '.an-atom-stage{position:relative;display:flex;justify-content:center;}',
    '.an-atom-canvas{display:block;border-radius:18px;background:radial-gradient(circle at 50% 46%,#ffffff 0%,#f7f4ec 72%,#f1ede1 100%);',
    'border:1px solid var(--line);touch-action:manipulation;}',
    '.an-atom-cap{min-height:44px;text-align:center;font-size:12.5px;line-height:1.7;color:var(--em3);margin:8px 2px 0;}',
    '.an-atom-cap b{color:var(--em);}',
    '.an-atom-chips{display:flex;gap:5px;flex-wrap:wrap;justify-content:center;margin:8px 0 0;}',
    '.an-atom-chip{background:var(--cream);border:1px solid var(--line);border-radius:999px;padding:4px 9px;font-size:10.5px;color:var(--em3);}',
    '.an-atom-chip b{color:var(--em);font-size:11.5px;}',
    '.an-atom-orbs{display:flex;gap:5px;flex-wrap:wrap;justify-content:center;width:100%;margin-top:2px;}',
    '.an-atom-orb{display:inline-flex;align-items:center;gap:4px;background:#fdf8e9;border:1px solid var(--gold2);',
    'border-radius:8px;padding:2px 7px;font-size:10.5px;color:#7a5f10;}',
    '.an-atom-orb i{font-style:normal;font-weight:800;font-size:11px;color:var(--em);}',
    '.an-atom-orb b{font-size:11px;color:#7a5f10;}',
    '.an-atom-legend{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin:9px 0 0;font-size:10px;color:var(--muted);}',
    '.an-atom-legend span{display:flex;align-items:center;gap:4px;}',
    '.an-atom-legend i{width:8px;height:8px;border-radius:50%;display:block;}',
    '.an-atom-row{display:flex;gap:8px;margin:10px 0 0;}',
    '.an-atom-btn{flex:1;padding:10px;border:1px solid var(--em);border-radius:13px;background:var(--em);color:#fff;',
    'font-family:inherit;font-size:13px;font-weight:700;cursor:pointer;transition:.14s;}',
    '.an-atom-btn:hover{background:var(--em3);border-color:var(--em3);}',
    '.an-atom-btn.ghost{background:var(--paper);color:var(--em);border-color:var(--line);}',
    '.an-atom-btn.ghost:hover{background:var(--cream);border-color:var(--gold);}',
    '.an-atom-foot{margin:9px 0 0;font-size:9.5px;color:var(--muted);line-height:1.7;text-align:center;}'
  ].join('');

  function injectCSS() {
    if (document.getElementById('an-atom-style')) return;
    var s = document.createElement('style');
    s.id = 'an-atom-style';
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  /* ------------------------------ النواة ------------------------------ */
  /* نقاط البروتونات والنيوترونات داخل نصف قطر محسوب مرة واحدة لكل عنصر */
  function nucleusPoints(e, Rn) {
    if (e._nuc && e._nucRn === Rn) return e._nuc;
    var n = e.mass, pts = [], kinds = [], i, k, t;
    var rnd = rngFor(e.sym + '|' + n);
    var nr = clamp(Rn / Math.sqrt(n) * 0.82, 1.7, 6.5);
    var inner = Math.max(0, Rn - nr);
    for (k = 0; k < n; k++) {
      var placed = null;
      for (t = 0; t < 140; t++) {
        var a = rnd() * Math.PI * 2, rad = Math.sqrt(rnd()) * inner;
        var x = Math.cos(a) * rad, y = Math.sin(a) * rad, ok = true;
        for (i = 0; i < pts.length; i++) {
          var dx = pts[i].x - x, dy = pts[i].y - y;
          if (dx * dx + dy * dy < 3.06 * nr * nr) { ok = false; break; }
        }
        if (ok) { placed = { x: x, y: y }; break; }
      }
      if (!placed) {
        var a2 = rnd() * Math.PI * 2, r2 = Math.sqrt(rnd()) * inner;
        placed = { x: Math.cos(a2) * r2, y: Math.sin(a2) * r2 };
      }
      pts.push(placed);
    }
    /* بروتونات بعدد العدد الذري، والباقي نيوترونات، مبعترة */
    for (k = 0; k < n; k++) kinds.push(k < e.Z ? 1 : 0);
    for (k = n - 1; k > 0; k--) { t = Math.floor(rnd() * (k + 1)); var tmp = kinds[k]; kinds[k] = kinds[t]; kinds[t] = tmp; }
    e._nuc = { pts: pts, kinds: kinds, nr: nr };
    e._nucRn = Rn;
    return e._nuc;
  }

  /* ------------------------------ الهندسة ------------------------------ */
  function springAt(t) {           /* spring يعدّي شوية ويرتد */
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    return 1 - Math.exp(-5.5 * t) * Math.cos(9.2 * t);
  }

  function camInit() {
    return { fx: 0, fy: 0, z: 1, vx: 0, vy: 0, vz: 0, tx: 0, ty: 0, tz: 1, alpha: 0 };
  }

  function camStep(c, dt) {
    var k = 95, d = 15;
    var ax = (c.tx - c.fx) * k - c.vx * d;
    var ay = (c.ty - c.fy) * k - c.vy * d;
    var az = (c.tz - c.z) * k - c.vz * d;
    c.vx += ax * dt; c.vy += ay * dt; c.vz += az * dt;
    c.fx += c.vx * dt; c.fy += c.vy * dt; c.z += c.vz * dt;
    if (c.z < 0.6) { c.z = 0.6; c.vz = 0; }
    if (c.z > 3.2) { c.z = 3.2; c.vz = 0; }
    c.alpha += (1 - c.alpha) * Math.min(1, dt * 7);
  }

  /* لون الناتج الحقيقي — من نص الكتاب ص١٧: احتراق الماغنسيوم ← مسحوق أبيض MgO */
  var PRODUCT = { Mg: { c: '242,245,243', k: 1 } };

  function mix(rgbA, rgbB, t) {
    var a = rgbA.split(','), b = rgbB.split(','), o = [];
    for (var i = 0; i < 3; i++) o.push(Math.round(+a[i] + (+b[i] - +a[i]) * t));
    return 'rgb(' + o.join(',') + ')';
  }

  function geom(e, W, H) {
    var n = e.shells.length;
    var m = Math.min(W, H);
    var R = m / 2 - Math.max(16, m * 0.085);   /* هامش واضح عشان المدار يتقفل جوه الكادر */
    var Rn = Math.min(9 + 3.2 * Math.cbrt(e.mass), R * 0.30) * (m > 500 ? 1.15 : 1);
    var r0 = Math.min(Rn + 16, R * 0.44);
    var radii = [];
    for (var i = 0; i < n; i++) radii.push(n === 1 ? R : r0 + (R - r0) * Math.pow(i / (n - 1), 0.8));
    return { cx: W / 2, cy: H / 2, Rn: Rn, radii: radii };
  }

  /* ------------------------------ المحرك ------------------------------ */
  function Atom(root) {
    var self = this;
    var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

    this.S = {
      el: E(NARR_EL),
      t0: 0, elapsed: 0, paused: false, done: false, reduced: !!(mq && mq.matches),
      sel: null, selAt: 0, visible: true, raf: null, lastDraw: 0, list: []
    };

    var wrap = h('div', 'an-atom');
    var head = h('div', 'an-atom-head');
    head.appendChild(h('div', 'an-atom-logo', 'Az'));
    var tt = h('div');
    tt.appendChild(h('div', 'an-atom-title', 'بناء الذرة'));
    tt.appendChild(h('div', 'an-atom-sub', 'النواة والمدارات والإلكترونات — العلوم · تالتة إعدادي أزهر'));
    head.appendChild(tt);
    wrap.appendChild(head);

    var strip = h('div', 'an-atom-strip');
    this.chipsEl = {};
    var seenExtra = false;
    ELEMENTS.forEach(function (e) {
      var extra = e.Z > 20;
      if (extra && !seenExtra) {
        seenExtra = true;
        strip.appendChild(h('span', 'an-atom-sep'));
      }
      var b = h('button', 'an-atom-el' + (extra ? ' extra' : ''));
      b.setAttribute('type', 'button');
      b.setAttribute('data-sym', e.sym);
      if (extra) b.setAttribute('data-extra', '1');
      b.innerHTML = '<span class="s">' + e.sym + '</span><span class="a">' + e.ar + '</span>';
      b.addEventListener('click', function () { self.select(e.sym); });
      strip.appendChild(b);
      self.chipsEl[e.sym] = b;
    });
    wrap.appendChild(strip);

    var now = h('div', 'an-atom-now');
    this.nowEl = now;
    wrap.appendChild(now);

    var stage = h('div', 'an-atom-stage');
    var cv = document.createElement('canvas');
    cv.className = 'an-atom-canvas';
    cv.setAttribute('data-fs-noscale', '1');
    cv.setAttribute('role', 'img');
    stage.appendChild(cv);
    wrap.appendChild(stage);
    this.cv = cv;
    this.ctx = cv.getContext('2d');

    this.capEl = h('div', 'an-atom-cap');
    wrap.appendChild(this.capEl);

    this.noteEl = h('div', 'an-atom-note');
    wrap.appendChild(this.noteEl);

    this.chips = h('div', 'an-atom-chips');
    wrap.appendChild(this.chips);

    var lg = h('div', 'an-atom-legend');
    lg.innerHTML = '<span><i style="background:#c8a53c"></i>بروتون</span>' +
      '<span><i style="background:#9fb3aa"></i>نيوترون</span>' +
      '<span><i style="background:#6ee7b7"></i>إلكترون</span>';
    wrap.appendChild(lg);

    var row = h('div', 'an-atom-row');
    var replay = h('button', 'an-atom-btn', 'إعادة');
    replay.setAttribute('type', 'button');
    replay.addEventListener('click', function () { self.select(self.S.el.sym); });
    this.pauseBtn = h('button', 'an-atom-btn ghost', 'إيقاف');
    this.pauseBtn.setAttribute('type', 'button');
    this.pauseBtn.addEventListener('click', function () { self.togglePause(); });
    row.appendChild(replay);
    row.appendChild(this.pauseBtn);
    wrap.appendChild(row);
    this.row = row;

    var foot = h('div', 'an-atom-foot');
    foot.innerHTML = 'العناصر من متسلسلة النشاط الكيميائي — كتاب العلوم تالتة إعدادي أزهر <span dir="ltr" style="unicode-bidi:isolate">٢٠٢٦/٢٠٢٧</span> ص٦ · الأعداد الذرية والتوزيع الإلكتروني: PubChem';
    wrap.appendChild(foot);

    root.appendChild(wrap);
    this.root = wrap;

    cv.addEventListener('click', function (ev) { self.onStage(ev); });
    this.syncButtons();

    /* ملء الشاشة وتغيّر المقاس */
    root.setAttribute('data-fs-cap-inside', '1');
    root.addEventListener('azhar:fullscreen', function (ev) { self.onFullscreen(ev); });
    window.addEventListener('azhar:fullscreen', function (ev) { self.onFullscreen(ev); });
    document.addEventListener('azhar:fullscreen', function (ev) { self.onFullscreen(ev); });
    document.addEventListener('azhar:resize', function (ev) {
      if (self.S.fs && ev && ev.detail && +ev.detail.width > 40) self.onFullscreen(ev);
      else self.resize();
    });
    window.addEventListener('azhar:resize', function (ev) {
      /* المقاس اللي جاي في الحدث يتحسب ملء شاشة بس لو إحنا أصلاً في الملء.
         بره الملء، أي resize معناه ارجع قيس من الحاوية — وإلا مقاس الكارت
         العادي بيتلبس على إنه مقاس شاشة والكانفس ينكمش. */
      if (self.S.fs && ev && ev.detail && +ev.detail.width > 40) self.onFullscreen(ev);
      else self.resize();
    });
    window.addEventListener('resize', function () { self.resize(); });
    if (mq) {
      var onMq = function () {
        self.S.reduced = !!mq.matches;
        if (self.S.reduced) { self.stop(); self.S.elapsed = 1e9; self.S.done = true; self.draw(); self.caption(); self.syncButtons(); }
        else { self.select(self.S.el.sym); }
      };
      if (mq.addEventListener) mq.addEventListener('change', onMq);
      else if (mq.addListener) mq.addListener(onMq);
    }
    if (window.ResizeObserver) {
      new ResizeObserver(function () { self.resize(); }).observe(cv);
    } else {
      window.addEventListener('resize', function () { self.resize(); });
    }
    if (window.IntersectionObserver) {
      new IntersectionObserver(function (en) {
        self.S.visible = en[0].isIntersecting;
        if (self.S.visible) { self.start(); self.resumeAudio(); } else { self.stop(); self.pauseAudio(); }
      }, { threshold: 0.05 }).observe(cv);
    }
    this.resize();
    this.select(NARR_EL);
  }

  Atom.prototype.applySize = function (w, h, dprCap) {
    var cv = this.cv;
    var dpr = Math.min(window.devicePixelRatio || 1, dprCap || 1.5);
    cv.width = Math.round(w * dpr);
    cv.height = Math.round(h * dpr);
    cv.style.width = w + 'px';
    cv.style.height = h + 'px';
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.W = w; this.H = h;
    this._bgKey = null; this._glowRn = null;
    this.draw();
  };

  Atom.prototype.resize = function () {
    var S = this.S, box = this.root;
    if (S.fs && S.fs.w > 40 && S.fs.h > 40) {
      var rt = box.getBoundingClientRect();
      var ct = this.cv.getBoundingClientRect();
      var inner = Math.max(0, ct.top - rt.top);
      var avail = Math.round(S.fs.h - Math.max(0, rt.top) - inner - 10);
      /* أرضية مطلقة: عمر الكانفس ما ينزل تحت ٢٦٠px في الملء، حتى لو
         الحساب طلع أصغر بسبب هندسة غريبة أو حدث مقاس مش متوقع. */
      if (avail < 260) avail = Math.max(260, Math.round(S.fs.h * 0.6));
      if (avail > S.fs.h) avail = S.fs.h;
      this.applySize(Math.round(S.fs.w), avail, 1.5);
      if (this.capEl) this.capEl.style.display = 'none';
      return;
    }
    if (this.capEl) this.capEl.style.display = '';
    var w = Math.min(box.clientWidth || 320, 360);
    if (w < 40) w = 320;
    var size = Math.min(w, 340);
    /* حماية من مقاس صغير: الكانفس عمره ما يقبل أقل من ٢٠٠px في المسار العادي */
    if (size < 200) size = Math.min(Math.max(w, 200), 340);
    this.applySize(size, size, 2.5);
  };

  Atom.prototype.onFullscreen = function (ev) {
    var d = (ev && ev.detail) || null;
    if (d && +d.width > 40 && +d.height > 40) {
      this.S.fs = { w: +d.width, h: +d.height };
    } else {
      this.S.fs = null;
    }
    this.resize();
  };

  Atom.prototype.select = function (sym) {
    var S = this.S;
    S.el = E(sym);
    S.list = [];
    for (var s = 0; s < S.el.shells.length; s++) {
      for (var i = 0; i < S.el.shells[s]; i++) S.list.push({ s: s, i: i, n: S.el.shells[s] });
    }
    S.stagger = clamp(2000 / S.list.length, 30, 130);
    if (!S.cam) S.cam = camInit();
    S.cam.tx = 0; S.cam.ty = 0; S.cam.tz = 1;
    S.cam.z = 2.35; S.cam.vz = -1.2;      /* دخول سينمائي: نبدأ جوه الذرة ونطلع بره */
    S.selT = 0;
    S.fx = 0;
    S.tl = 0;
    S.capId = '';
    S.total = S.list.length * S.stagger + 260;
    S.sel = null;
    S.done = false;
    S.paused = false;
    if (this.noteEl) {
      if (S.el.Z > 20) {
        this.noteEl.className = 'an-atom-note on';
        this.noteEl.textContent = 'دي مش مطلوبة في منهجك — الكتاب بيقف عند الكالسيوم.';
      } else {
        this.noteEl.className = 'an-atom-note';
        this.noteEl.textContent = '';
      }
    }
    this.pauseBtn.textContent = 'إيقاف';
    S.t0 = (window.performance ? performance.now() : Date.now());
    S.playT0 = S.t0;
    S.beat = 0;
    S.narr = (sym === NARR_EL);
    S.capId = S.narr ? NARR[0].id : '';
    S.finished = false;
    S.elapsed = 0;
    this.start();
    if (S.narr) this.playFrom(0);
    else { this.pauseAudio(); S.playT0 = (window.performance ? performance.now() : Date.now()); }
    this.chrome();
  };

  Atom.prototype.chrome = function () {
    var e = this.S.el, k;
    for (k in this.chipsEl) if (this.chipsEl.hasOwnProperty(k)) {
      this.chipsEl[k].className = 'an-atom-el' +
        (this.chipsEl[k].getAttribute('data-extra') ? ' extra' : '') + (k === e.sym ? ' on' : '');
    }
    this.nowEl.innerHTML = '<b>' + e.ar + '</b><span class="sym">' + e.sym + '</span>' +
      '<span class="z">العدد الذري <b>' + ar(e.Z) + '</b></span>';
    var html = '<span class="an-atom-chip">بروتونات <b>' + ar(e.Z) + '</b></span>' +
      '<span class="an-atom-chip">إلكترونات <b>' + ar(e.Z) + '</b></span>' +
      '<span class="an-atom-chip">' + plOrb(e.shells.length) + '</span>';
    var pills = '';
    for (var si = 0; si < e.shells.length; si++) {
      pills += '<span class="an-atom-orb"><i dir="ltr" style="direction:ltr;unicode-bidi:isolate">' +
        (SHELL[si] || '') + '</i> <b>' + ar(e.shells[si]) + '</b></span>';
    }
    this.chips.innerHTML = html + '<span class="an-atom-orbs">' + pills + '</span>';
    this.syncButtons();
    if (this.chipsEl[e.sym] && this.chipsEl[e.sym].scrollIntoView) {
      try { this.chipsEl[e.sym].scrollIntoView({ block: 'nearest', inline: 'center' }); } catch (x) {}
    }
  };

  /* ---------- الصوت: مصدر الزمن الرئيسي ---------- */
  Atom.prototype.ensureAudio = function () {
    var S = this.S;
    if (S.au !== undefined) return S.au;
    try {
      S.au = new Audio();
      S.au.preload = 'auto';
      S.au.addEventListener('ended', function () {});
    } catch (e) { S.au = null; }
    return S.au;
  };

  Atom.prototype.playFrom = function (ms) {
    var S = this.S, i = 0;
    S.tl = ms;
    S.playT0 = (window.performance ? performance.now() : Date.now()) - ms;
    for (i = 0; i < NARR.length; i++) {
      if (ms >= NARR[i].start * 1000 && ms < (NARR[i].start + NARR[i].dur) * 1000) break;
    }
    if (i >= NARR.length) i = NARR.length - 1;
    S.beat = i;
    var au = this.ensureAudio();
    if (au) {
      try {
        au.src = AUDIO_BASE + NARR[i].id + '.mp3';
        au.currentTime = Math.max(0, (ms - NARR[i].start * 1000) / 1000);
        au.volume = 1;
        var pr = au.play();
        if (pr && pr.catch) pr.catch(function () { S.audioOff = true; });
      } catch (e) { S.audioOff = true; }
    } else { S.audioOff = true; }
  };

  Atom.prototype.pauseAudio = function () {
    var S = this.S;
    if (S.au && S.au.pause) { try { S.au.pause(); } catch (e) {} }
  };

  Atom.prototype.resumeAudio = function () {
    var S = this.S;
    if (!S.au || S.audioOff) return;
    try {
      var pr = S.au.play();
      if (pr && pr.catch) pr.catch(function () {});
    } catch (e) {}
  };

  Atom.prototype.masterTime = function () {
    var S = this.S;
    if (S.au && S.au.readyState > 0 && !S.audioOff && !S.paused) {
      var bt = NARR[S.beat] ? NARR[S.beat].start * 1000 : 0;
      return bt + S.au.currentTime * 1000;
    }
    var now = (window.performance ? performance.now() : Date.now());
    return Math.max(0, now - S.playT0);
  };

  Atom.prototype.syncButtons = function () {
    var S = this.S;
    if (!this.row) return;
    if (S.reduced) { this.row.style.display = 'none'; return; }
    this.row.style.display = '';
    this.pauseBtn.textContent = S.paused ? 'تشغيل' : 'إيقاف';
  };

  Atom.prototype.beatAt = function (ms) {
    var i;
    for (i = 0; i < NARR.length; i++) {
      if (ms < (NARR[i].start + NARR[i].dur) * 1000) return i;
    }
    return NARR.length - 1;
  };

  Atom.prototype.start = function () {
    var S = this.S, self = this;
    if (S.raf) return;
    if (S.playT0 === undefined) S.playT0 = (window.performance ? performance.now() : Date.now());
    var step = function (ts) {
      S.raf = null;
      var dt = S.lastTs ? Math.min(0.05, (ts - S.lastTs) / 1000) : 0.016;
      S.lastTs = ts;
      if (S.cam && !S.reduced) camStep(S.cam, dt);
      S.selT = (S.selT || 0) + dt;

      /* الزمن الرئيسي = زمن الصوت */
      var tl = S.paused ? (S.tl || 0) : self.masterTime();
      if (tl > TL.total) tl = TL.total;
      S.tl = tl;
      var span = Math.max(1, TL.fillTo - TL.fillFrom);
      S.elapsed = clamp((tl - TL.fillFrom) / span, 0, 1) * S.total;
      S.done = tl >= TL.fillTo;
      S.fx = Math.max(0, tl - TL.clusterFrom);
      S.morph = clamp((tl - TL.colorFrom) / TL.colorDur, 0, 1);
      if (S.reduced) { S.elapsed = S.total; S.done = true; S.cam.alpha = 1; }
      if (!S.reduced && tl > TL.clusterFrom + 200 && !S.sel && S.cam.tz > 0.6) S.cam.tz = 0.5;

      /* الكابشن = جملة الصوت الحالية */
      if (S.narr) {
        var bi = self.beatAt(tl);
        if (bi !== S.beat) { S.beat = bi; S.capId = NARR[bi].id; S.sel = null; }
      }
      self.draw();
      self.caption();
      if (tl >= TL.total) { self.stop(); self.pauseAudio(); S.finished = true; return; }
      S.raf = requestAnimationFrame(step);
    };
    S.raf = requestAnimationFrame(step);
  };

  Atom.prototype.stop = function () {
    if (this.S.raf) { cancelAnimationFrame(this.S.raf); this.S.raf = null; }
  };

  Atom.prototype.finishNow = function () {
    var S = this.S;
    S.paused = false;
    this.pauseBtn.textContent = 'إيقاف';
    S.t0 = (window.performance ? performance.now() : Date.now()) - S.total;
    S.elapsed = S.total;
    S.done = true;
    this.draw();
    this.caption();
  };

  Atom.prototype.togglePause = function () {
    var S = this.S;
    if (S.reduced) return;
    if (S.paused) {
      S.paused = false;
      S.playT0 = (window.performance ? performance.now() : Date.now()) - (S.tl || 0);
      this.pauseBtn.textContent = 'إيقاف';
      this.resumeAudio();
      this.start();
    } else {
      S.paused = true;
      this.pauseBtn.textContent = 'تشغيل';
      this.pauseAudio();
    }
    this.syncButtons();
    this.caption();
  };

  /* ------------------------------ المشهد ------------------------------ */
  function sceneBG(ctx, W, H, S) {
    var key = W + 'x' + H;
    if (S._bgKey !== key) {
      S._bgKey = key;
      var g1 = ctx.createLinearGradient(0, 0, W, H);
      g1.addColorStop(0, '#0b352a');
      g1.addColorStop(0.52, '#134c3b');
      g1.addColorStop(1, '#082820');
      S._bg = g1;
      var v = ctx.createRadialGradient(W * 0.5, H * 0.46, W * 0.10, W * 0.5, H * 0.52, W * 0.80);
      v.addColorStop(0, 'rgba(0,0,0,0)');
      v.addColorStop(1, 'rgba(0,0,0,.58)');
      S._vig = v;
      var d = [], rnd = rngFor('dust'), i;
      for (i = 0; i < 36; i++) {
        d.push({ x: rnd() * W, y: rnd() * H, r: 0.6 + rnd() * 1.5,
          a: 0.08 + rnd() * 0.30, s: 0.22 + rnd() * 0.75 });
      }
      S._dust = d;
    }
    ctx.fillStyle = S._bg;
    ctx.fillRect(0, 0, W, H);
    var cam = S.cam || camInit();
    var dust = S._dust, i, p, x, y;
    for (i = 0; i < dust.length; i++) {
      p = dust[i];
      x = (p.x - cam.fx * p.s * 30) % W; if (x < 0) x += W;
      y = (p.y - cam.fy * p.s * 30) % H; if (y < 0) y += H;
      ctx.beginPath();
      ctx.arc(x, y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(239,220,166,' + p.a.toFixed(3) + ')';
      ctx.fill();
    }
    ctx.fillStyle = S._vig;
    ctx.fillRect(0, 0, W, H);
  }

  /* ------------------------------ الرسم ------------------------------ */
  Atom.prototype.draw = function () {
    var S = this.S, ctx = this.ctx, e = S.el;
    if (!ctx || !this.W) return;
    var g = geom(e, this.W, this.H);
    var W = this.W, H = this.H;
    var cam = S.cam || (S.cam = camInit());
    ctx.clearRect(0, 0, W, H);
    sceneBG(ctx, W, H, S);

    ctx.save();
    ctx.translate(W / 2 - (g.cx + cam.fx) * cam.z, H / 2 - (g.cy + cam.fy) * cam.z);
    ctx.scale(cam.z, cam.z);
    ctx.globalAlpha = cam.alpha;

    /* هالة النواة */
    if (S._glowRn !== g.Rn) {
      S._glowRn = g.Rn;
      var gl = ctx.createRadialGradient(g.cx, g.cy, g.Rn * 0.3, g.cx, g.cy, g.Rn * 4.2);
      gl.addColorStop(0, 'rgba(239,220,166,.40)');
      gl.addColorStop(0.45, 'rgba(200,165,60,.14)');
      gl.addColorStop(1, 'rgba(200,165,60,0)');
      S._glow = gl;
    }
    ctx.beginPath();
    ctx.arc(g.cx, g.cy, g.Rn * 4.2, 0, Math.PI * 2);
    ctx.fillStyle = S._glow;
    ctx.fill();

    /* النواة */
    var nuc = nucleusPoints(e, g.Rn);
    for (var k = 0; k < nuc.pts.length; k++) {
      var p = nuc.pts[k];
      ctx.beginPath();
      ctx.arc(g.cx + p.x, g.cy + p.y, nuc.nr, 0, Math.PI * 2);
      ctx.fillStyle = nuc.kinds[k] ? '#c8a53c' : '#9fb3aa';
      ctx.fill();
    }

    /* المدارات */
    var activeShell = -1, lastOn = -1;
    for (var q = 0; q < S.list.length; q++) {
      var pr = clamp((S.elapsed - q * S.stagger) / 260, 0, 1);
      if (pr > 0) { activeShell = S.list[q].s; lastOn = q; }
    }
    if (S.done) activeShell = e.shells.length - 1;

    for (var s = 0; s < g.radii.length; s++) {
      ctx.beginPath();
      ctx.arc(g.cx, g.cy, g.radii[s], 0, Math.PI * 2);
      var ringCol = 'rgba(196,214,205,.28)';
      var prr = PRODUCT[e.sym];
      if (prr && S.morph > 0) ringCol = 'rgba(' + prr.c + ',' + (0.28 + 0.55 * S.morph).toFixed(3) + ')';
      ctx.strokeStyle = (s === activeShell && !S.done) ? 'rgba(239,220,166,.85)' : ringCol;
      ctx.lineWidth = (s === activeShell && !S.done) ? 1.7 : 1.1;
      ctx.stroke();
      var la = -Math.PI * 0.68;
      var lx = g.cx + Math.cos(la) * (g.radii[s] + 8), ly = g.cy + Math.sin(la) * (g.radii[s] + 8);
      ctx.beginPath();
      ctx.arc(lx, ly, 6.4, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(8,40,32,.82)';
      ctx.fill();
      ctx.font = '700 9.5px ui-sans-serif, system-ui, Tahoma, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#b9d3c7';
      ctx.fillText(SHELL[s] || '', lx, ly + 0.5);
    }

    /* الإلكترونات */
    S.pos = [];
    var rotBase = S.reduced ? 0 : S.elapsed * 0.00006;
    for (var j = 0; j < S.list.length; j++) {
      var it = S.list[j];
      var pp = clamp((S.elapsed - j * S.stagger) / 260, 0, 1);
      var ease = springAt(pp);
      var rot = rotBase * (it.s % 2 ? -1 : 1);
      var ang = -Math.PI / 2 + (it.i / it.n) * Math.PI * 2 + rot;
      var rad = g.radii[it.s] + (1 - ease) * 16;
      var x = g.cx + Math.cos(ang) * rad, y = g.cy + Math.sin(ang) * rad;
      if (pp <= 0) continue;
      S.pos.push({
        x: W / 2 + (x - g.cx - cam.fx) * cam.z,
        y: H / 2 + (y - g.cy - cam.fy) * cam.z,
        wx: x, wy: y, s: it.s, i: it.i, n: it.n
      });

      if (pp < 1) {
        ctx.beginPath();
        ctx.moveTo(g.cx + Math.cos(ang) * (g.radii[it.s] + 18), g.cy + Math.sin(ang) * (g.radii[it.s] + 18));
        ctx.lineTo(x, y);
        ctx.strokeStyle = 'rgba(200,165,60,' + (0.5 * (1 - ease)).toFixed(3) + ')';
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }
      var rr = (it.n > 16 ? 2.05 : 2.45) + (1 - ease) * 1.9;
      ctx.beginPath();
      ctx.arc(x, y, rr * 2.6, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(110,231,183,.13)';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x, y, rr, 0, Math.PI * 2);
      ctx.fillStyle = '#6ee7b7';
      ctx.fill();
      if (j === lastOn && pp < 1) {
        ctx.beginPath();
        ctx.arc(x, y, rr + 3.4, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(200,165,60,.85)';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
      if (S.sel && S.sel.s === it.s && S.sel.i === it.i) {
        var pulse = 3.2 + Math.sin((S.selT || 0) * 7) * 0.9;
        ctx.beginPath();
        ctx.arc(x, y, rr + pulse + 1.6, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(239,220,166,.35)';
        ctx.lineWidth = 3.4;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(x, y, rr + pulse, 0, Math.PI * 2);
        ctx.strokeStyle = '#efdca6';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    }
    /* بودرة بيضا بتتطاير وتستقر — مسحوق أكسيد الماغنسيوم (ص١٧) */
    if (S.done && !S.reduced) {
      var ca = clamp((S.fx || 0) / 900, 0, 1);
      if (ca > 0.01) {
        var pr = PRODUCT[e.sym];
        var kk2 = pr ? (S.morph || 0) * pr.k : 0;
        if (!S.powder) {
          var rnd2 = rngFor('powder'), pz = [], pi;
          for (pi = 0; pi < 110; pi++) {
            var ang2 = rnd2() * Math.PI * 2;
            var rr2 = 0.25 + rnd2() * 1.15;
            pz.push({ a: ang2, r: rr2, s: 0.9 + rnd2() * 1.9,
              ph: rnd2() * Math.PI * 2, sp: 0.35 + rnd2() * 0.9, y: rnd2() * 0.3 });
          }
          S.powder = pz;
        }
        var R0b = g.radii[g.radii.length - 1];
        var t2 = (S.fx || 0) / 1000;
        ctx.globalAlpha = cam.alpha;
        for (var q2 = 0; q2 < S.powder.length; q2++) {
          var P = S.powder[q2];
          var grow = Math.min(1, (S.fx || 0) / (900 * P.sp));
          var rad2 = R0b * (0.35 + P.r * 0.95) * (0.55 + 0.45 * grow);
          var sway = Math.sin(t2 * 0.9 + P.ph) * R0b * 0.06;
          var px2 = g.cx + Math.cos(P.a) * rad2 + sway;
          var py2 = g.cy + Math.sin(P.a) * rad2 - (P.y + t2 * 0.05 * P.sp) * R0b * 0.5;
          var alpha2 = 0.20 + 0.55 * grow;
          ctx.beginPath();
          ctx.arc(px2, py2, P.s, 0, Math.PI * 2);
          ctx.fillStyle = kk2 > 0 ? 'rgba(' + pr.c + ',' + (alpha2 * (0.35 + 0.65 * kk2)).toFixed(3) + ')'
            : 'rgba(196,214,205,' + (alpha2 * 0.55).toFixed(3) + ')';
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
    }

    ctx.globalAlpha = 1;
    ctx.restore();

    if (S.fs) this.drawCaption(ctx, W, H);
  };

  /* كابشن محروق جوه المشهد — بيظهر في وضع ملء الشاشة فقط (الشرح لازم يتقري) */
  Atom.prototype.capText = function () {
    var S = this.S;
    if (S.sel) {
      var sn = SHELL[S.sel.s];
      var ord = ['الأول', 'التاني', 'التالت', 'الرابع', 'الخامس', 'السادس'][S.sel.s] || '';
      return 'الإلكترون ده في مدار ' + sn + ' — ' + ord + ' مدار من الداخل، وفيه ' + plEl(S.sel.n) + '.';
    }
    var i;
    for (i = 0; i < NARR.length; i++) if (NARR[i].id === S.capId) return NARR[i].text;
    return '';
  };

  Atom.prototype.drawCaption = function (ctx, W, H) {
    var txt = this.capText();
    if (!txt) return;
    var fs = Math.max(14, Math.min(17, W * 0.041));
    ctx.save();
    ctx.direction = 'rtl';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '600 ' + fs.toFixed(1) + 'px "Segoe UI", Tahoma, system-ui, sans-serif';
    var maxW = W - 44, words = txt.split(' '), lines = [], cur = '', i, test;
    for (i = 0; i < words.length; i++) {
      test = cur ? cur + ' ' + words[i] : words[i];
      if (ctx.measureText(test).width > maxW && cur) { lines.push(cur); cur = words[i]; }
      else cur = test;
    }
    if (cur) lines.push(cur);
    if (lines.length > 3) lines = lines.slice(0, 3);
    var lh = fs * 1.5;
    var barH = lines.length * lh + 22;
    var barY = H - barH - 14;
    ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(6,32,26,0.96)';
    var r = 14, x0 = 12, w0 = W - 24;
    ctx.beginPath();
    ctx.moveTo(x0 + r, barY);
    ctx.lineTo(x0 + w0 - r, barY);
    ctx.quadraticCurveTo(x0 + w0, barY, x0 + w0, barY + r);
    ctx.lineTo(x0 + w0, barY + barH - r);
    ctx.quadraticCurveTo(x0 + w0, barY + barH, x0 + w0 - r, barY + barH);
    ctx.lineTo(x0 + r, barY + barH);
    ctx.quadraticCurveTo(x0, barY + barH, x0, barY + barH - r);
    ctx.lineTo(x0, barY + r);
    ctx.quadraticCurveTo(x0, barY, x0 + r, barY);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#f7f4ec';
    for (i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i], W / 2, barY + 11 + lh * (i + 0.5));
    }
    ctx.restore();
  };

  /* ------------------------------ الكلام ------------------------------ */
  Atom.prototype.caption = function () {
    var S = this.S, e = S.el, txt;
    var nm = SHELL[e.shells.length - 1] || 'K';
    if (S.sel) {
      var sn = SHELL[S.sel.s];
      var ord = ['الأول', 'التاني', 'التالت', 'الرابع', 'الخامس', 'السادس'][S.sel.s] || '';
      txt = 'الإلكترون اللي دوست عليه في مدار <b>' + sn + '</b> — ' + ord +
        ' مدار من الداخل، وفيه <b>' + plEl(S.sel.n) + '</b>.';
    } else if (S.narr && S.capId) {
      var bt = null, bi;
      for (bi = 0; bi < NARR.length; bi++) if (NARR[bi].id === S.capId) bt = NARR[bi];
      txt = bt ? bt.text : '';
    } else if (S.reduced) {
      txt = 'نسخة ساكنة: ذرة <b>' + e.ar + '</b> مبنية جاهزة — <b>' + plEl(e.Z) +
        '</b> في <b>' + plOrb(e.shells.length) + '</b>، من غير أي حركة.';
    } else if (S.paused) {
      txt = 'متوقف. دوس <b>تشغيل</b> تكمّل الإلكترونات، أو <b>إعادة</b> تبدأ من الأول.';
    } else if (!S.done) {
      var q = 0, sh = 0, filled = 0;
      for (q = 0; q < S.list.length; q++) {
        if (clamp((S.elapsed - q * S.stagger) / 260, 0, 1) > 0) { sh = S.list[q].s; filled++; }
      }
      var inShell = 0;
      for (q = 0; q < S.list.length; q++) if (S.list[q].s === sh && clamp((S.elapsed - q * S.stagger) / 260, 0, 1) > 0) inShell++;
      txt = 'الإلكترونات بتدخل مدار <b>' + SHELL[sh] + '</b> واحد ورا التاني — <b>' +
        ar(inShell) + '</b> من <b>' + ar(e.shells[sh]) + '</b>.';
    } else {
      txt = 'ذرة <b>' + e.ar + '</b> جاهزة: <b>' + plEl(e.Z) + '</b> في <b>' +
        plOrb(e.shells.length) + '</b>. دوس على أي إلكترون تشوف هو في أنهي مدار.';
      if (e.Z > 20) txt += ' <span style="color:#6c7c74">(فوق الكالسيوم سعة المدارين M وN بتوصل ١٨ و٣٢)</span>';
    }
    if (this._capTxt !== txt) { this._capTxt = txt; this.capEl.innerHTML = txt; }
  };

  /* ------------------------------ اللمس ------------------------------ */
  Atom.prototype.onStage = function (ev) {
    var S = this.S;
    if (!S.done && !S.reduced) { this.finishNow(); return; }
    var r = this.cv.getBoundingClientRect();
    var x = ev.clientX - r.left, y = ev.clientY - r.top;
    var best = null, bd = 15 * 15;
    for (var i = 0; i < (S.pos || []).length; i++) {
      var p = S.pos[i], dx = p.x - x, dy = p.y - y, d = dx * dx + dy * dy;
      if (d < bd) { bd = d; best = p; }
    }
    if (best) {
      S.sel = { s: best.s, i: best.i, n: best.n };
      S.cam.tx = best.wx - this.W / 2; S.cam.ty = best.wy - this.H / 2;
      S.cam.tz = 1.5;
    } else {
      S.sel = null;
      S.cam.tx = 0; S.cam.ty = 0; S.cam.tz = 1;
    }
    this.draw();
    this.caption();
  };

  /* ------------------------------ التركيب ------------------------------ */
  var instances = [];

  function mount(root) {
    if (!root || root.getAttribute('data-an-atom-ready') === '1') return null;
    root.setAttribute('data-an-atom-ready', '1');
    injectCSS();
    var a = new Atom(root);
    instances.push(a);
    return a;
  }

  NS.labs[ID] = { id: ID, title: 'بناء الذرة', unit: 'الوحدة الأولى — التفاعلات الكيميائية', mount: mount };

  function auto() {
    var nodes = document.querySelectorAll('[data-science-lab="' + ID + '"]');
    for (var i = 0; i < nodes.length; i++) mount(nodes[i]);
  }
  NS.scan = auto;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto);
  else auto();
  if (window.MutationObserver) {
    new MutationObserver(function (muts) {
      for (var i = 0; i < muts.length; i++) {
        var add = muts[i].addedNodes || [];
        for (var j = 0; j < add.length; j++) {
          var n = add[j];
          if (n.nodeType === 1 && n.getAttribute && n.getAttribute('data-science-lab') === ID) mount(n);
        }
      }
    }).observe(document.body, { childList: true, subtree: true });
  }

  /* واجهة للاختبار الآلي فقط (مش بتظهر للمستخدم) */
  NS.labs[ID]._debug = {
    select: function (sym) { instances[0].select(sym); },
    replay: function () { instances[0].select(instances[0].S.el.sym); },
    pause: function () { instances[0].togglePause(); },
    finish: function () { instances[0].finishNow(); },
    state: function () {
      var a = instances[0];
      return { sym: a.S.el.sym, done: a.S.done, elapsed: a.S.elapsed, paused: a.S.paused, reduced: a.S.reduced, electrons: (a.S.pos || []).length };
    },
    elements: function () { return ELEMENTS; },
    probe: function () {
      var a = instances[0], e = a.S.el;
      var g = geom(e, a.W, a.H);
      var hist = {};
      (a.S.pos || []).forEach(function (p) {
        var d = Math.sqrt(Math.pow(p.x - g.cx, 2) + Math.pow(p.y - g.cy, 2));
        var k = Math.round(d);
        hist[k] = (hist[k] || 0) + 1;
      });
      return { W: a.W, H: a.H, radii: g.radii, cx: g.cx, cy: g.cy, hist: hist };
    }
  };
})();
