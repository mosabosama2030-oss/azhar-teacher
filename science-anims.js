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

  function scan() {
    var fb = document.getElementById('focus-body');
    var ft = document.getElementById('focus-title');
    if (!fb || !ft) return 0;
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
      try { mount(sec.querySelector('.azh-anim-host')); mounted++; } catch (e) {}
    }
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
