/* science-anims.js — يركّب طبقات الأنيميشن في صفحات دروس العلوم.
   ليه ملف مستقل؟ عشان الطبقات نفسها مابتعرفش حاجة عن صفحات الدروس، وعشان
   نقل أي طبقة من درس لدرس يبقى تعديل سطر واحد في PLACEMENT تحت.

   العقد مع أي طبقة (زي ما اتفقنا):
   - بتسجّل نفسها: AzharScience.labs[id].mount أو AzharScience.anims[id].mount
     أو AzharBondAnim.mount.
   - بتركّب في حاوية [data-science-lab] / [data-science-anim].
   - بتسمع 'azhar:fullscreen' و'resize' وتعيد رسم الكانفس بنفسها.
   - كلاساتها ببادئة an-* (أو azra-* في reaction) ومابنلمسش SCI. */
(function () {
  'use strict';

  /* الطبقة → الدرس. أي نقل بين الدروس = تعديل هنا بس. */
  var PLACEMENT = {
    'science:0:0': ['atom-anim-science', 'bond-anim'],
    'science:0:1': ['reaction-anim', 'redox-anim']
  };

  /* الطبقات اللي كابشنها مغطّى جوه الملء: atom بيرسمه جوه الكانفس، وbond عنده
     لوحة شرح كاملة بنفس الجملة، فالشريط الثابت بيبقى تكرار. الاتنين كابشنهم
     الـHTML بيتخفي في الملء بدل ما يتثبّت. */
  var CAP_INSIDE = { 'atom-anim-science': 1, 'bond-anim': 1 };

  var TITLES = {
    'atom-anim-science': 'بناء الذرة: النواة والإلكترونات',
    'bond-anim': 'التكافؤ والأيونات والروابط',
    'reaction-anim': 'حركة التفاعلات الكيميائية',
    'redox-anim': 'الأكسدة والاختزال: حركة الإلكترونات'
  };

  var NOTES = {
    'atom-anim-science': 'اضغط على أي إلكترون تعرف مداره. العناصر اللي فوق الكالسيوم مطلوبة في منهجك؟ لأ — الكتاب بيقف عند الكالسيوم.',
    'bond-anim': 'اختر عنصرين وشوف الإلكترون بيسافر من فلز إلى لافلز، والشبكة البلورية، والرابطة التساهمية.',
    'reaction-anim': 'شغّل المشهد وشوف الذرات بتفارق وبتتحد، والعدّاد بيحسب ذرات كل عنصر في كل خطوة.',
    'redox-anim': 'الإلكترون هو البطل: عدّاد الإلكترونات المنتقلة لازم يقفل على ٢ = ٢.'
  };

  /* صوت التفاعلات: كل مشهد (rx key) له مقاطعه n1..nN في assets/audio/science/.
     الجدول ده مبني من أسماء الملفات نفسها — ٧٤ مقطع في ١١ مشهد. */
  var REACTION_NARR = {"scenes": [{"scene": "agcl", "base": "assets/audio/science/", "beats": [{"id": "n1", "file": "agcl-n1.mp3"}, {"id": "n2", "file": "agcl-n2.mp3"}, {"id": "n3", "file": "agcl-n3.mp3"}, {"id": "n4", "file": "agcl-n4.mp3"}, {"id": "n5", "file": "agcl-n5.mp3"}, {"id": "n6", "file": "agcl-n6.mp3"}, {"id": "n7", "file": "agcl-n7.mp3"}]}, {"scene": "caco3", "base": "assets/audio/science/", "beats": [{"id": "n1", "file": "caco3-n1.mp3"}, {"id": "n2", "file": "caco3-n2.mp3"}, {"id": "n3", "file": "caco3-n3.mp3"}, {"id": "n4", "file": "caco3-n4.mp3"}, {"id": "n5", "file": "caco3-n5.mp3"}, {"id": "n6", "file": "caco3-n6.mp3"}]}, {"scene": "ch4", "base": "assets/audio/science/", "beats": [{"id": "n1", "file": "ch4-n1.mp3"}, {"id": "n2", "file": "ch4-n2.mp3"}, {"id": "n3", "file": "ch4-n3.mp3"}, {"id": "n4", "file": "ch4-n4.mp3"}, {"id": "n5", "file": "ch4-n5.mp3"}, {"id": "n6", "file": "ch4-n6.mp3"}, {"id": "n7", "file": "ch4-n7.mp3"}]}, {"scene": "co2", "base": "assets/audio/science/", "beats": [{"id": "n1", "file": "co2-n1.mp3"}, {"id": "n2", "file": "co2-n2.mp3"}, {"id": "n3", "file": "co2-n3.mp3"}, {"id": "n4", "file": "co2-n4.mp3"}, {"id": "n5", "file": "co2-n5.mp3"}, {"id": "n6", "file": "co2-n6.mp3"}, {"id": "n7", "file": "co2-n7.mp3"}]}, {"scene": "cuo", "base": "assets/audio/science/", "beats": [{"id": "n1", "file": "cuo-n1.mp3"}, {"id": "n2", "file": "cuo-n2.mp3"}, {"id": "n3", "file": "cuo-n3.mp3"}, {"id": "n4", "file": "cuo-n4.mp3"}, {"id": "n5", "file": "cuo-n5.mp3"}, {"id": "n6", "file": "cuo-n6.mp3"}, {"id": "n7", "file": "cuo-n7.mp3"}]}, {"scene": "fe3o4", "base": "assets/audio/science/", "beats": [{"id": "n1", "file": "fe3o4-n1.mp3"}, {"id": "n2", "file": "fe3o4-n2.mp3"}, {"id": "n3", "file": "fe3o4-n3.mp3"}, {"id": "n4", "file": "fe3o4-n4.mp3"}, {"id": "n5", "file": "fe3o4-n5.mp3"}, {"id": "n6", "file": "fe3o4-n6.mp3"}, {"id": "n7", "file": "fe3o4-n7.mp3"}]}, {"scene": "hgo", "base": "assets/audio/science/", "beats": [{"id": "n1", "file": "hgo-n1.mp3"}, {"id": "n2", "file": "hgo-n2.mp3"}, {"id": "n3", "file": "hgo-n3.mp3"}, {"id": "n4", "file": "hgo-n4.mp3"}, {"id": "n5", "file": "hgo-n5.mp3"}, {"id": "n6", "file": "hgo-n6.mp3"}, {"id": "n7", "file": "hgo-n7.mp3"}]}, {"scene": "mghcl", "base": "assets/audio/science/", "beats": [{"id": "n1", "file": "mghcl-n1.mp3"}, {"id": "n2", "file": "mghcl-n2.mp3"}, {"id": "n3", "file": "mghcl-n3.mp3"}, {"id": "n4", "file": "mghcl-n4.mp3"}, {"id": "n5", "file": "mghcl-n5.mp3"}, {"id": "n6", "file": "mghcl-n6.mp3"}]}, {"scene": "mgo", "base": "assets/audio/science/", "beats": [{"id": "n1", "file": "mgo-n1.mp3"}, {"id": "n2", "file": "mgo-n2.mp3"}, {"id": "n3", "file": "mgo-n3.mp3"}, {"id": "n4", "file": "mgo-n4.mp3"}, {"id": "n5", "file": "mgo-n5.mp3"}, {"id": "n6", "file": "mgo-n6.mp3"}, {"id": "n7", "file": "mgo-n7.mp3"}]}, {"scene": "naoh", "base": "assets/audio/science/", "beats": [{"id": "n1", "file": "naoh-n1.mp3"}, {"id": "n2", "file": "naoh-n2.mp3"}, {"id": "n3", "file": "naoh-n3.mp3"}, {"id": "n4", "file": "naoh-n4.mp3"}, {"id": "n5", "file": "naoh-n5.mp3"}, {"id": "n6", "file": "naoh-n6.mp3"}]}, {"scene": "zncu", "base": "assets/audio/science/", "beats": [{"id": "n1", "file": "zncu-n1.mp3"}, {"id": "n2", "file": "zncu-n2.mp3"}, {"id": "n3", "file": "zncu-n3.mp3"}, {"id": "n4", "file": "zncu-n4.mp3"}, {"id": "n5", "file": "zncu-n5.mp3"}, {"id": "n6", "file": "zncu-n6.mp3"}, {"id": "n7", "file": "zncu-n7.mp3"}]}]};

  function api(id) {
    var S = window.AzharScience || {};
    if (S.labs && S.labs[id] && typeof S.labs[id].mount === 'function') return S.labs[id].mount;
    if (S.anims && S.anims[id] && typeof S.anims[id].mount === 'function') return S.anims[id].mount;
    if (id === 'bond-anim' && window.AzharBondAnim && typeof window.AzharBondAnim.mount === 'function') return window.AzharBondAnim.mount;
    return null;
  }

  function keyForTitle(t) {
    var L = window.LESSONS || {};
    for (var k in L) {
      if (L[k] && L[k].title === t) return k;
    }
    return null;
  }

  function build(id) {
    var sec = document.createElement('section');
    sec.className = 'azh-anim-sec';
    sec.setAttribute('data-azh-anim', id);
    /* الطبقات اللي بترسم كابشنها جوه الكانفس بنفسها: كابشنها الـHTML بيتخفي في الملء
       بدل ما يتثبّت تحت الشاشة (وإلا يبقى عندنا كابشنين). atom من النسخة v3. */
    if (CAP_INSIDE[id]) sec.setAttribute('data-fs-cap-inside', '');
    sec.style.cssText = 'margin:26px 0 10px';
    var h = document.createElement('h3');
    h.style.cssText = 'margin:0 0 6px;font-size:17px;color:#efdca6';
    h.textContent = TITLES[id] || 'أنيميشن';
    h.setAttribute('data-fs-hide', '1');
    var n = document.createElement('p');
    n.className = 'hint';
    n.style.cssText = 'margin:0 0 10px;line-height:1.8';
    n.textContent = NOTES[id] || '';
    n.setAttribute('data-fs-hide', '1');
    var host = document.createElement('div');
    host.className = 'azh-anim-host';
    host.setAttribute('data-science-lab', id);
    if (id === 'bond-anim') host.setAttribute('data-science-anim', 'bond');
    sec.appendChild(h);
    if (NOTES[id]) sec.appendChild(n);
    sec.appendChild(host);
    return sec;
  }

  /* معامل ليها حاوية خاصة ومحدش بيحطها في صفحة الدرس: الدرس → أسماء المعامل. */
  var LESSON_LABS = { 'science:0:2': ['lab-smoking'], 'science:1:1': ['lab-circuits'], 'science:1:2': ['lab-magnetism'], 'science:3:1': ['lab-geotime'] };

  function mountLabs() {
    var fb = document.getElementById('focus-body');
    if (!fb) return;
    var ft = document.getElementById('focus-title');
    var L = window.LESSONS || {}, key = null;
    if (ft) { for (var k in L) { if (L[k] && L[k].title === ft.textContent) { key = k; break; } } }
    var want = (key && LESSON_LABS[key]) || [];
    if (!want.length) return;
    var slots = fb.querySelectorAll('.azl-lab');
    /* بعض الصفحات ملهاش خانات .azl-lab: بنحط المعمل جوه كارت الودجت نفسه. */
    var host = slots.length ? slots[slots.length - 1]
             : (function () {
                 var w = fb.querySelector('[data-science-widget]');
                 return w ? (w.parentElement || null) : null;
               })();
    if (!host) return;
    for (var i = 0; i < want.length; i++) {
      var id = want[i];
      if (fb.querySelector('[data-science-lab="' + id + '"]')) continue;
      var lab = window.AzharScience && window.AzharScience.labs && window.AzharScience.labs[id];
      if (!lab || typeof lab.mount !== 'function') continue;
      var box = document.createElement('div');
      box.setAttribute('data-science-lab', id);
      box.className = 'azh-game-host';
      host.appendChild(box);
      try { lab.mount(box); } catch (e) {}
    }
  }

  /* لعبة المعادلات: ليها حاوية خاصة [data-science-lab="lab-equations-game"] ومفيش
     حد بيحطها في صفحة الدرس. بنحطها جوه آخر خانة معمل في الصفحة ونشغّلها. */
  function mountGame() {
    var fb = document.getElementById('focus-body');
    if (!fb) return;
    if (fb.querySelector('[data-science-lab="lab-equations-game"]')) return;
    var L = window.AzharScience && window.AzharScience.labs && window.AzharScience.labs['lab-equations-game'];
    if (!L || typeof L.mount !== 'function') return;
    var slots = fb.querySelectorAll('.azl-lab');
    if (!slots.length) return;
    var host = slots[slots.length - 1];
    var box = document.createElement('div');
    box.setAttribute('data-science-lab', 'lab-equations-game');
    box.className = 'azh-game-host';
    host.appendChild(box);
    try { L.mount(box); } catch (e) {}
  }

  function scan() {
    var fb = document.getElementById('focus-body');
    var ft = document.getElementById('focus-title');
    if (!fb || !ft) return 0;
    /* المعامل مستقلة عن جدول الطبقات: بتتركّب حتى في درس ملهوش أنيميشن. */
    try { mountLabs(); } catch (e) {}
    var key = keyForTitle(ft.textContent);
    var list = key && PLACEMENT[key];
    if (!list) return 0;
    var mounted = 0;
    for (var i = 0; i < list.length; i++) {
      var id = list[i];
      if (fb.querySelector('[data-azh-anim="' + id + '"]')) continue;
      var mount = api(id);
      if (!mount) continue;
      var sec = build(id);
      fb.appendChild(sec);
      try {
        var host = sec.querySelector('.azh-anim-host');
        var api2;
        if (id === 'redox-anim') {
          /* redox: صوت لكل مشهد على حدة عن طريق audioMap(base) بتاعة الطبقة نفسها. */
          var R = window.AzharScience && window.AzharScience.labs && window.AzharScience.labs['redox-anim'];
          api2 = (R && typeof R.audioMap === 'function') ? mount(host, { audio: R.audioMap('assets/audio/redox/') }) : mount(host);
        } else {
          api2 = mount(host);
        }
        if (id === 'reaction-anim' && api2 && typeof api2.setNarration === 'function') {
          api2.setNarration(REACTION_NARR, { base: 'assets/audio/science/' });
        }
        mounted++;
      } catch (e) {}
    }
    try { mountGame(); } catch (e) {}
    return mounted;
  }

  var pending = null;
  function later() {
    if (pending) return;
    pending = setTimeout(function () { pending = null; scan(); }, 250);
  }

  function boot() {
    var mo = new MutationObserver(later);
    try { mo.observe(document.body, { childList: true, subtree: true }); } catch (e) {}
    window.addEventListener('resize', later);
    /* الطبقات ممكن تتحمّل بعد فتح الدرس، فبنعيد المحاولة كام مرة. */
    [400, 1200, 2500].forEach(function (ms) { setTimeout(scan, ms); });
    scan();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.AzharScienceAnims = { scan: scan, placement: PLACEMENT };
})();
