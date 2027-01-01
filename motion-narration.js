/* =====================================================================
   motion-narration — صوت المعلّم + الكابشن + خط زمني مبني على مدة الصوت
   ---------------------------------------------------------------------
   ملف مستقل: مفيش مكتبات، مفيش شبكة، مش بيلمس منطق الأسئلة ولا النتيجة.
   الصوت بيتحمّل من ملفات جوه الحزمة (أوفلاين) بأسماء <scene>_<id>.mp3.

   التركيب:
     <script src="motion-science.js"></script>
     <script src="narration-science-unit1.js"></script>   ← فيه window.AZ_NARRATION
     <script src="motion-narration.js"></script>
     <script>AzharScience.narration.attach();</script>

   لو ملف صوت ناقص، الخطوة بتاخد est_sec بتاعها والتطبيق مايقفش.
   ===================================================================== */
(function () {
  'use strict';
  var NS = (window.AzharScience = window.AzharScience || {});
  if (NS.narration && NS.narration.__ready) return;

  var CSS_ID = 'azs-narr-css';
  var CSS = [
    '.msn-cap{position:relative;margin:10px 12px 2px;padding:11px 14px;border-radius:14px;',
    'background:linear-gradient(180deg,rgba(255,255,255,.07),rgba(200,165,60,.10));',
    'border:1px solid rgba(239,220,166,.28);font-size:14.5px;line-height:1.95;color:#f4efe2;',
    'opacity:0;transform:translate3d(0,6px,0);transition:opacity .28s linear,transform .28s cubic-bezier(.34,1.4,.64,1);',
    'min-height:52px;display:flex;align-items:center;gap:10px}',
    '.msn-cap.on{opacity:1;transform:none}',
    '.msn-cap:not(.on){display:none}',
    '.msn-cap b{flex:none;width:22px;height:22px;border-radius:50%;display:grid;place-items:center;',
    'font-size:11px;color:#f3e3ab;background:rgba(200,165,60,.22);border:1px solid rgba(200,165,60,.5)}',
    '.msn-row{display:flex;align-items:center;gap:9px;margin:8px 12px 10px}',
    '.msn-btn{display:inline-flex;align-items:center;justify-content:center;gap:7px;height:44px;padding:0 16px;',
    'border-radius:13px;border:1px solid rgba(239,220,166,.35);background:rgba(255,255,255,.08);color:#f4efe2;font-family:inherit;',
    'font-size:14px;font-weight:700;cursor:pointer}',
    '.msn-btn.main{background:#c8a53c;color:#1b1405;border-color:#c8a53c;min-width:120px}',
    '.msn-btn:disabled{opacity:.5}',
    '.msn-bar{flex:1;height:6px;border-radius:99px;background:rgba(255,255,255,.16);overflow:hidden}',
    '.msn-bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#1d6b52,#c8a53c);border-radius:99px}',
    '.msn-time{font-size:11.5px;color:#d7cfba;direction:ltr;min-width:44px;text-align:center}',
    '.player.ms-narr .controls{display:none!important}',
    '.player.ms-narr .voice-note{display:none!important}',
    '@media (prefers-reduced-motion:reduce){.msn-cap{transition:none}}'
  ].join('');
  function styleOnce() {
    if (document.getElementById(CSS_ID)) return;
    var st = document.createElement('style');
    st.id = CSS_ID; st.textContent = CSS; document.head.appendChild(st);
  }

  var AR = '0123456789';
  function arNum(n) { return String(n).replace(/[0-9]/g, function (d) { return AR.charAt(+d); }); }
  function mmss(s) { s = Math.max(0, Math.round(s)); return arNum(Math.floor(s / 60)) + ':' + arNum((s % 60) < 10 ? '0' + (s % 60) : s % 60); }

  var S = {
    data: null, base: '', scenes: {}, scene: null,
    beats: [], idx: 0, playing: false, audio: null, el: {},
    fallbackTimer: null, raf: null, pausedByView: false, started: false
  };

  function sceneKey() {
    /* مفتاح الدرس الحالي من بيانات الدروس نفسها: عنوان الصفحة → مفتاح الدرس.
       الاعتماد على data-science-widget كان بيرجّع نفس المفتاح لكل الدروس. */
    try {
      var ft0 = document.getElementById('focus-title');
      var L0 = window.LESSONS || {};
      if (ft0) {
        for (var k0 in L0) {
          if (L0[k0] && L0[k0].title === ft0.textContent) return 'lesson:' + k0;
        }
      }
      if (window.APP && window.APP.state && window.APP.state.lesson) return 'lesson:' + window.APP.state.lesson;
    } catch (e00) {}
    /* التطبيق الحقيقي: الدرس كله صفحة واحدة في #focus-body وفيه معمل/ودجت علوم */
    try {
      var fb = document.getElementById('focus-body');
      if (fb && fb.querySelector('[data-science-lab],[data-science-widget]')) {
        var w = fb.querySelector('[data-science-widget]');
        var lid = w ? (w.getAttribute('data-science-widget') || '') : '';
        return 'lesson:' + (lid || 'science');
      }
    } catch (e0) {}
    /* النموذج القديم: مقاطع */
    try {
      if (typeof window.state !== 'undefined' && window.SEGMENTS && window.SEGMENTS[window.state.seg]) {
        return 'u1-' + window.SEGMENTS[window.state.seg].id;
      }
    } catch (e) {}
    return null;
  }

  function pushScene(out, sc, t) {
    if (!sc || !sc.beats) return t;
    for (var i = 0; i < sc.beats.length; i++) {
      var b = sc.beats[i];
      var d = (typeof b.dur === 'number' && b.dur > 0) ? b.dur : (b.est_sec || 3);
      out.push({ id: b.id, text: b.text, step: b.step || (i + 1), dur: d, start: t,
                 src: S.base + sc.scene + '-' + b.id + '.mp3', scene: sc.scene });
      t += d;
    }
    return t;
  }

  function buildTimeline(key) {
    var out = [], t = 0, i;
    if (key && key.indexOf('lesson:') === 0) {
      var lid = key.slice(7);
      var map = (S.data.lessons || {})[lid];
      /* بيانات درس مفيهاش خريطة دروس: بنستخدم كل المشاهد بترتيبها. الملفات
         بتتحط لكل درس لوحده (AZ_NARRATIONS)، فمفيش خطر إن مشهد درس يظهر في درس تاني. */
      /* ملف الشرح بيخص درس واحد: لو خريطة الدروس مفتاحة بمفتاح تاني (زي
         lesson-u1-l1)، بناخد مدخلها الوحيد بدل ما نرجّع فاضي. */
      if (!map || !map.length) {
        var lk = Object.keys(S.data.lessons || {});
        if (lk.length === 1) map = S.data.lessons[lk[0]];
      }
      if ((!map || !map.length) && !(S.data.lessons && Object.keys(S.data.lessons).length)) {
        map = (S.data.scenes || []).map(function (sc) { return sc.scene; });
      }
      if (!map || !map.length) return out;   /* الدرس ده مالوش شرح مسجّل — منركّبش حاجة غلط */
      for (i = 0; i < map.length; i++) t = pushScene(out, S.scenes[map[i]], t);
      return out;
    }
    return pushScene(out, S.scenes[key], 0) ? out : out;
  }

  function paintCaption(text, step) {
    var cap = S.el.cap;
    if (!cap) return;
    cap.innerHTML = '<b>' + arNum(step) + '</b><span>' + text + '</span>';
    cap.classList.add('on');
  }
  function hideCaption() { if (S.el.cap) S.el.cap.classList.remove('on'); }

  function syncVisual(elapsed) {
    try {
      if (typeof window.reveal === 'function') window.reveal(elapsed);
    } catch (e) {}
  }
  function setStepNow(beat) {
    /* في الوضع الساكن بنقلّب الخطوة على طول من غير ما نحرّك حاجة */
    try {
      if (typeof window.reveal === 'function') window.reveal(beat.start + 0.01);
    } catch (e) {}
  }

  function tick() {
    if (!S.playing) return;
    var b = S.beats[S.idx];
    if (!b) return;
    var el = b.start + (S.audio && !S.audio.paused ? (S.audio.currentTime || 0) : 0);
    syncVisual(el);
    var fill = S.el.fill;
    if (fill) fill.style.width = Math.min(100, (el / S.total) * 100).toFixed(1) + '%';
    if (S.el.time) S.el.time.textContent = mmss(el) + ' / ' + mmss(S.total);
    S.raf = requestAnimationFrame(tick);
  }

  function playBeat(i) {
    if (i >= S.beats.length) { finish(); return; }
    S.idx = i;
    var b = S.beats[i];
    paintCaption(b.text, b.step);
    if (REDUCED) setStepNow(b);
    var a = S.audio;
    a.onended = null;
    a.onerror = null;
    a.src = b.src;
    a.onended = function () { if (S.playing) playBeat(i + 1); };
    a.onerror = function () { fallbackPlay(b, i); };
    var pr = a.play();
    if (pr && pr.catch) pr.catch(function () { fallbackPlay(b, i); });
  }

  /* ملف ناقص؟ نمشي بالتقدير الزمني بدل ما نقف */
  function fallbackPlay(b, i) {
    clearTimeout(S.fallbackTimer);
    S.fallbackTimer = setTimeout(function () { if (S.playing) playBeat(i + 1); }, (b.dur || 3) * 1000);
  }

  function play() {
    if (!S.beats.length) return;
    S.playing = true;
    S.started = true;
    if (S.el.btn) S.el.btn.textContent = 'إيقاف مؤقت';
    if (!REDUCED) S.raf = requestAnimationFrame(tick);
    var b = S.beats[S.idx];
    if (S.audio.src && S.audio.src.indexOf(b.src) >= 0 && S.audio.currentTime > 0 && S.audio.paused) {
      S.audio.play();
      S.audio.onended = function () { playBeat(S.idx + 1); };
    } else {
      playBeat(S.idx);
    }
  }
  function pause() {
    S.playing = false;
    if (S.raf) { cancelAnimationFrame(S.raf); S.raf = null; }
    clearTimeout(S.fallbackTimer);
    try { S.audio.pause(); } catch (e) {}
    if (S.el.btn) S.el.btn.textContent = 'كمّل الشرح';
  }
  function toggle() { S.playing ? pause() : play(); }
  function stop() {
    pause();
    S.idx = 0;
    try { S.audio.pause(); S.audio.currentTime = 0; } catch (e) {}
    hideCaption();
    if (S.el.fill) S.el.fill.style.width = '0%';
    if (S.el.time) S.el.time.textContent = mmss(0) + ' / ' + mmss(S.total || 0);
    if (S.el.btn) S.el.btn.textContent = 'ابدأ الشرح';
    if (REDUCED) syncVisual(0);
  }
  function finish() {
    S.playing = false;
    if (S.raf) { cancelAnimationFrame(S.raf); S.raf = null; }
    hideCaption();
    if (S.el.btn) S.el.btn.textContent = 'أعد الشرح';
    S.idx = 0;
    if (S.el.fill) S.el.fill.style.width = '100%';
    try { if (typeof window.reveal === 'function') window.reveal(1e6); } catch (e) {}
  }

  var REDUCED = false;

  function buildUI(host) {
    var cap = document.createElement('div');
    cap.className = 'msn-cap';
    var row = document.createElement('div');
    row.className = 'msn-row';
    var btn = document.createElement('button');
    btn.className = 'msn-btn main';
    btn.type = 'button';
    btn.textContent = 'ابدأ الشرح';
    var rep = document.createElement('button');
    rep.className = 'msn-btn';
    rep.type = 'button';
    rep.textContent = 'من الأول';
    var bar = document.createElement('div');
    bar.className = 'msn-bar';
    var fill = document.createElement('i');
    bar.appendChild(fill);
    var time = document.createElement('span');
    time.className = 'msn-time';
    time.setAttribute('dir', 'ltr');
    time.style.direction = 'ltr';
    time.style.unicodeBidi = 'isolate';
    time.textContent = '0:00 / 0:00';
    row.appendChild(btn); row.appendChild(rep); row.appendChild(bar); row.appendChild(time);
    var fig = host.querySelector('.fig');
    if (fig && fig.parentNode) fig.parentNode.insertBefore(cap, fig.nextSibling);
    else if (host.id === 'focus-body') host.insertBefore(cap, host.firstChild);
    else host.appendChild(cap);
    if (cap.parentNode) cap.parentNode.insertBefore(row, cap.nextSibling); else host.appendChild(row);
    btn.addEventListener('click', function () { if (S.playing) pause(); else play(); });
    rep.addEventListener('click', function () { stop(); play(); });
    S.el = { cap: cap, btn: btn, rep: rep, fill: fill, time: time, row: row };
  }

  function attach(opts) {
    opts = opts || {};
    styleOnce();
    /* سجل الشرح: كل درس له مدخله في AZ_NARRATIONS؛ AZ_NARRATION القديم يفضل شغال. */
    var data = opts.data;
    if (!data) {
      var reg = window.AZ_NARRATIONS || {}, lid = null;
      try {
        var ft = document.getElementById('focus-title');
        var L = window.LESSONS || {};
        for (var k in L) { if (L[k] && ft && L[k].title === ft.textContent) { lid = k; break; } }
      } catch (e1) {}
      data = (lid && reg[lid]) || reg[window.AZ_NARRATION && window.AZ_NARRATION.lesson] || window.AZ_NARRATION;
    }
    if (!data || !data.scenes) { try { console.warn('[narration] مفيش بيانات شرح'); } catch (e) {} return false; }
    S.data = data;
    S.base = opts.base || data.base || 'assets/audio/science-0-0/';
    if (S.base.indexOf('assets/') !== 0) S.base = 'assets/' + S.base.replace(/^\/+/, '');
    REDUCED = !!(NS.motion && NS.motion.reduced);
    for (var i = 0; i < data.scenes.length; i++) S.scenes[data.scenes[i].scene] = data.scenes[i];

    S.audio = new Audio();
    S.audio.preload = 'auto';

    /* الواجهة بتتركّب على المشغّل أول ما يظهر، وبتتبني تاني لو المشغّل اتغيّر */
    S.host = null;
    /* توقف لو خرج من الشاشة */
    /* توقف لو خرج من الشاشة */
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (ents) {
        for (var k = 0; k < ents.length; k++) {
          if (ents[k].isIntersecting) {
            if (S.pausedByView && S.playing === false && S.started) { /* المستخدم هو اللي يكمّل */ }
            S.pausedByView = false;
          } else if (S.playing) {
            S.pausedByView = true;
            pause();
          }
        }
      }, { threshold: 0.25 });
      var st = document.getElementById('focus-body') || document.getElementById('stage');
      if (st) io.observe(st);
      S.io = io;
    }
    document.addEventListener('visibilitychange', function () {
      if (document.hidden && S.playing) pause();
    });

    bindScene();
    NS.narration.__ready = 1;
    return true;
  }

  /* كل ما المقطع يتغيّر: نوقف الصوت ونحمّل مشهده */
  var lastScene = null;
  /* بيانات الشرح بتتغيّر مع الدرس: الملفات كلها في سجل AZ_NARRATIONS، فبنقرا
     مدخل الدرس الحالي قبل ما نبني التايم لاين بدل ما نثبّت بيانات أول درس. */
  function useData(lid) {
    var reg = window.AZ_NARRATIONS || {};
    var d = lid && reg[lid];
    if (!d || d === S.data) return;
    S.data = d;
    S.base = d.base || S.base;
    S.scenes = {};
    for (var i = 0; i < (d.scenes || []).length; i++) S.scenes[d.scenes[i].scene] = d.scenes[i];
    lastScene = null;
  }

  function bindScene() {
    var load = function () {
      try {
        var ft1 = document.getElementById('focus-title'), L1 = window.LESSONS || {}, lid1 = null;
        if (ft1) { for (var k1 in L1) { if (L1[k1] && L1[k1].title === ft1.textContent) { lid1 = k1; break; } } }
        if (lid1) useData(lid1);
      } catch (e9) {}
      var fb = document.getElementById('focus-body');
      var p = (fb && fb.querySelector('[data-science-lab],[data-science-widget]')) ? fb : document.querySelector('.player');
      if (p && p !== S.host) {
        S.host = p;
        p.classList.add('ms-narr');
        buildUI(p);
      }
      var key = sceneKey();
      if (!key || key === lastScene) return;
      lastScene = key;
      var beats = buildTimeline(key);
      if (!beats.length) { S.beats = []; return; }
      stop();
      S.scene = key;
      S.beats = beats;
      S.total = S.beats.length ? S.beats[S.beats.length - 1].start + S.beats[S.beats.length - 1].dur : 0;
      if (S.el.time) S.el.time.textContent = mmss(0) + ' / ' + mmss(S.total);
      if (S.el.btn) S.el.btn.textContent = 'ابدأ الشرح';
    };
    load();
    setInterval(load, 400);
  }

  NS.narration = {
    attach: attach,
    play: play,
    pause: pause,
    toggle: toggle,
    stop: stop,
    debug: function () {
      var a = S.audio || {};
      return { src: a.src || '', ready: a.readyState, err: a.error ? (a.error.code || 1) : 0,
               t: a.currentTime || 0, paused: !!a.paused, base: S.base, idx: S.idx };
    },
    state: function () {
      return { scene: typeof S.scene === 'string' ? S.scene : (S.scene && S.scene.scene), idx: S.idx, playing: S.playing, beats: S.beats.length, total: S.total || 0 };
    },
    timeline: function () { return S.beats.slice(); }
  };
})();
