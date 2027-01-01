/* =====================================================================
   lab-entry.js — مدخل المعامل التفاعلية
   ---------------------------------------------------------------------
   المشكلة اللي بيحلها: المعمل بيركّب نفسه جوّه صفحة الدرس وبيفضل مدفون تحت
   نص طويل (٨٧٠٠px وأكتر في درس الاحتراق)، فمفيش أي حاجة تقول للطالبة إن
   فيه معمل، ولا مدخل واحد يوصّلها ليه.

   اللي بيعمله (أربع حاجات، ومش بيغيّر ترتيب المحتوى):
   ١) شاشة «المعامل» في القايمة الجانبية: قايمة كل الدروس اللي فيها معمل،
      وكل بند بيفتح الدرس وينزل على المعمل مباشرة.
   ٢) زرار بارز في أول صفحة الدرس بيودّي على أول معمل — وبيظهر بس لو الدرس
      فيه معمل فعلًا (بنتأكد من وجود [data-science-lab] في الصفحة نفسها).
   ٣) علامة صغيرة «معمل تفاعلي» جنب اسم الدرس في فهرس المادة.
   ٤) يشيل التركيب المكرر: بعض الدروس كانت بتتركّب فيها نفس المعمل مرتين
      (مرة من صفحة الدرس lesson-u*.js ومرة من جدول extraLabs في app.js)،
      فبنخلي أول نسخة بس ونشيل الزيادة وعنوانها لو بقى فاضي.

   مستقل تمامًا زي guided-layer.js: صفر مكتبات، صفر طلبات شبكة، ومش بيلمس
   ملفات المحرك. بيشتغل في التطبيق المثبّت وفي الملف الأوفلاين الواحد.
   ===================================================================== */
(function () {
  'use strict';

  /* الدرس → وصف سطر واحد للمعمل اللي جواه. القايمة دي هي مصدر شاشة «المعامل»،
     والزرار في الدرس بيتأكد من الصفحة نفسها بعد كده. */
  var LABS = {
    'science:0:0': 'رموز وتكافؤ وتوزيع إلكتروني + موازنة معادلات بإيدك',
    'science:0:1': 'خلط مواد وتشغيل تفاعل: لهب ودخان ومعادلة موزونة',
    'science:0:2': 'مرّر سيجارة وشوف الضرر على كل عضو',
    'science:1:0': 'سلايدرات جهد ومقاومة، والتيار بيتحسب لحظيًا',
    'science:1:1': 'دوائر بتوالي وتوازي، وتركيب قطع في مكانها',
    'science:1:2': 'مغناطيس كهربي ومحرك ومولد بيتحركوا قدامك',
    'science:2:0': 'مربع بانيت: صفات الأبناء من الأليلين',
    'science:2:1': 'البيئة تختار: أجيال بتتغيّر قدامك',
    'science:3:0': 'رتّب الطبقات واقرا السجل الحفري',
    'science:3:1': 'سلّم الزمن الجيولوجي وعمر النصف'
  };

  var BTN_ID = 'lesson-lab-btn';

  function focusBody() { return document.getElementById('focus-body'); }
  function overlayOpen() {
    var o = document.getElementById('focus-overlay');
    return !!(o && !o.hidden);
  }
  function firstLab(fb) {
    return fb.querySelector('[data-science-lab]') ||
           fb.querySelector('.azl-lab') ||
           fb.querySelector('[data-science-widget]');
  }
  function esc(t) {
    return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c];
    });
  }
  function arNum(n) {
    return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; });
  }

  /* ---------- ١) شاشة المعامل ---------- */
  function labRows() {
    var O = window.OUTLINE || {};
    var out = [];
    for (var key in LABS) {
      if (!LABS.hasOwnProperty(key)) continue;
      var p = key.split(':');
      var subj = (window.SUBJECTS || []).filter(function (s) { return s.id === p[0]; })[0] ||
                 (window.SUBJECTS || {})[p[0]];
      var o = O[p[0]];
      var u = o && o.units && o.units[+p[1]];
      var l = u && u.lessons && u.lessons[+p[2]];
      if (!l) continue;
      out.push({
        key: key,
        title: l.title,
        subject: (subj && subj.name) || p[0],
        page: l.page || (u && u.page) || '',
        desc: LABS[key]
      });
    }
    return out;
  }

  function setNavActive(mine) {
    Array.prototype.forEach.call(document.querySelectorAll('.nav-item'), function (b) {
      b.classList.toggle('is-active', mine ? b.hasAttribute('data-lab-nav') : false);
    });
  }

  var OVERLAY_ID = 'lab-screen';

  function closeLabs() {
    var o = document.getElementById(OVERLAY_ID);
    if (o && o.parentNode) o.parentNode.removeChild(o);
    setNavActive(false);
    var nav = document.querySelector('.nav-item.is-active');
    if (!nav) {
      var cur = document.querySelector('[data-route="subjects"]');
      if (cur) cur.classList.add('is-active');
    }
  }

  /* شاشة المعامل بتترسم كطبقة فوق التطبيق (زي الشرح المبسّط)، مش جوه #view.
     السبب: شاشة #view بيتم رندرها من أكتر من مكان في التطبيق، وأي كتابة فيها
     بتتمسح بعدها بشوية. الطبقة فوق مابتتعارضش مع أي رندر. */
  function showLabs() {
    if (document.getElementById(OVERLAY_ID)) return;
    var rows = labRows();

    var wrap = document.createElement('div');
    wrap.id = OVERLAY_ID;
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-label', 'المعامل التفاعلية');
    wrap.style.cssText = 'position:fixed;inset:0;z-index:160;background:rgba(12,58,45,.62);padding:18px;overflow:auto;direction:rtl';

    var panel = document.createElement('div');
    panel.style.cssText = 'max-width:980px;margin:0 auto;background:var(--cream,#f7f4ec);color:#12211b;border-radius:20px;padding:20px 20px 26px;box-shadow:0 18px 60px rgba(0,0,0,.35)';

    var head = document.createElement('div');
    head.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:12px;margin:0 0 6px';
    var h2 = document.createElement('h2');
    h2.textContent = 'المعامل التفاعلية';
    h2.style.cssText = 'margin:0;font-size:22px;color:#0c3a2d';
    var x = document.createElement('button');
    x.type = 'button';
    x.textContent = '×';
    x.setAttribute('aria-label', 'إغلاق');
    x.style.cssText = 'border:0;background:#0c3a2d;color:#efdca6;width:40px;height:40px;border-radius:50%;font-size:22px;cursor:pointer';
    x.addEventListener('click', closeLabs);
    head.appendChild(h2);
    head.appendChild(x);
    panel.appendChild(head);

    var p = document.createElement('p');
    p.textContent = 'كل درس فيه معمل بيشتغل بإيدك. اضغطي على أي بند يفتح الدرس وينزّل على المعمل على طول.';
    p.style.cssText = 'margin:0 0 16px;line-height:1.9;color:#4a5a52';
    panel.appendChild(p);

    if (!rows.length) {
      var e = document.createElement('p');
      e.textContent = 'مفيش معامل متاحة.';
      panel.appendChild(e);
    } else {
      var grid = document.createElement('div');
      grid.style.cssText = 'display:grid;gap:12px;grid-template-columns:repeat(auto-fill,minmax(300px,1fr))';
      rows.forEach(function (r) {
        var card = document.createElement('button');
        card.type = 'button';
        card.setAttribute('data-lab-open', r.key);
        card.style.cssText = 'text-align:start;cursor:pointer;font-family:inherit;background:#fff;border:1px solid rgba(12,58,45,.16);border-radius:16px;padding:14px 16px;display:block';
        var t = document.createElement('div');
        t.textContent = r.title;
        t.style.cssText = 'font-weight:700;font-size:16px;color:#0c3a2d;line-height:1.6';
        var m = document.createElement('div');
        m.textContent = r.subject + (r.page ? ' · ص ' + arNum(r.page) : '');
        m.style.cssText = 'font-size:13px;color:#6c7c74;margin-top:4px';
        var d = document.createElement('div');
        d.textContent = r.desc;
        d.style.cssText = 'font-size:13.5px;line-height:1.9;margin-top:8px;color:#12211b';
        var go = document.createElement('div');
        go.textContent = 'افتح المعمل ←';
        go.style.cssText = 'margin-top:10px;color:#8a6d1f;font-weight:700;font-size:13.5px';
        card.appendChild(t); card.appendChild(m); card.appendChild(d); card.appendChild(go);
        card.addEventListener('click', function () { closeLabs(); openLab(r.key); });
        grid.appendChild(card);
      });
      panel.appendChild(grid);
    }

    wrap.appendChild(panel);
    wrap.addEventListener('click', function (ev) { if (ev.target === wrap) closeLabs(); });
    document.body.appendChild(wrap);
    setNavActive(true);
    try { panel.scrollTop = 0; } catch (e) {}
  }

  /* فتح الدرس من شاشة المعامل: بنستخدم بوابة التطبيق نفسها (AZHAR_GOTO) عشان
     نوصل لشاشة المادة، وبعدين بنضغط زر «افتح» بتاع الدرس، وبعدها بننزل على
     المعمل. كل ده من غير أي لمس لمحرك التطبيق. */
  function openLab(key) {
    var sid = String(key).split(':')[0];
    if (typeof window.AZHAR_GOTO === 'function') {
      window.AZHAR_GOTO('subject:' + sid);
    } else {
      var nav = document.querySelector('[data-route="subjects"]');
      if (nav) nav.click();
    }
    setTimeout(function () {
      var b = document.querySelector('[data-lesson="' + key + '"]');
      if (!b) return;
      b.click();
      setTimeout(function () { jump(); }, 1100);
    }, 600);
  }

  /* ---------- ٢) الزرار في أول الدرس ---------- */
  function addButton() {
    var fb = focusBody();
    if (!fb || !overlayOpen()) return;
    if (document.getElementById(BTN_ID)) return;
    if (!fb.querySelector('[data-science-lab]')) return;

    var b = document.createElement('button');
    b.type = 'button';
    b.id = BTN_ID;
    b.className = 'primary-btn';
    b.textContent = '🧪 معمل الدرس — افتحه من هنا';
    b.style.cssText = 'margin:0 0 14px;font-size:16px;padding:12px 18px;width:auto';
    b.setAttribute('aria-label', 'روح لمعمل الدرس التفاعلي');
    b.addEventListener('click', jump);
    fb.insertBefore(b, fb.firstChild);
  }

  function scrollToTarget(fb, t, quiet) {
    var r = t.getBoundingClientRect();
    var fr = fb.getBoundingClientRect();
    var delta = r.top - fr.top;
    if (!quiet || Math.abs(delta) > 40) {
      fb.scrollTop = Math.max(0, fb.scrollTop + delta - 8);
    }
  }

  function jump() {
    var fb = focusBody();
    if (!fb) return;
    var t = firstLab(fb);
    if (!t) return;
    scrollToTarget(fb, t);
    /* الصفحة بتطول شوية بعد التركيب (كانفس وودجت)، فبنظبّط الموضع مرتين */
    setTimeout(function () { scrollToTarget(fb, t, true); }, 400);
    setTimeout(function () { scrollToTarget(fb, t, true); }, 1300);
    var card = t;
    try {
      card = (t.closest && (t.closest('.azs-card') || t.closest('.azh-anim-sec') || t.closest('[data-science-lab]'))) || t;
    } catch (e) { card = t; }
    card.style.transition = 'box-shadow .35s';
    card.style.boxShadow = '0 0 0 3px #efdca6';
    setTimeout(function () { card.style.boxShadow = ''; }, 2600);
  }

  /* ---------- ٣) العلامة في فهرس المادة ---------- */
  function addBadges() {
    var v = document.getElementById('view');
    if (!v) return;
    var rows = v.querySelectorAll('.lesson');
    for (var i = 0; i < rows.length; i++) {
      var row = rows[i];
      if (row.getAttribute('data-lab-mark')) continue;
      var btn = row.querySelector('[data-lesson]');
      if (!btn) { row.setAttribute('data-lab-mark', '0'); continue; }
      var key = btn.getAttribute('data-lesson');
      row.setAttribute('data-lab-mark', '1');
      if (!LABS[key]) continue;
      var holder = row.querySelector('span');
      if (!holder || holder.querySelector('.lab-mark')) continue;
      var s = document.createElement('span');
      s.className = 'badge ok lab-mark';
      s.style.marginInlineStart = '6px';
      s.textContent = 'معمل تفاعلي';
      holder.appendChild(s);
    }
  }

  /* ---------- ٤) شيل التركيب المكرر ---------- */
  function dedupe() {
    var fb = focusBody();
    if (!fb) return;
    var seen = {};
    var nodes = fb.querySelectorAll('[data-science-lab]');
    for (var i = 0; i < nodes.length; i++) {
      var id = nodes[i].getAttribute('data-science-lab');
      if (!id) continue;
      if (!seen[id]) { seen[id] = 1; continue; }
      var dup = nodes[i];
      var parent = dup.parentNode;
      if (parent) parent.removeChild(dup);
      if (parent && parent !== fb && parent.children.length === 0 &&
          !(parent.textContent || '').trim()) {
        var up = parent.parentNode;
        if (up) up.removeChild(parent);
      }
    }
    var heads = fb.querySelectorAll('h3');
    for (var j = 0; j < heads.length; j++) {
      var h = heads[j];
      if ((h.textContent || '').trim() !== 'معمل الدرس') continue;
      var nxt = h.nextElementSibling, empty = true;
      while (nxt && nxt.tagName !== 'H3') {
        if ((nxt.matches && nxt.matches('[data-science-lab]')) ||
            (nxt.querySelector && nxt.querySelector('[data-science-lab]'))) { empty = false; break; }
        nxt = nxt.nextElementSibling;
      }
      if (empty && h.parentNode) h.parentNode.removeChild(h);
    }
  }

  /* ---------- التشغيل ---------- */
  var lastTitle = '', wasOpen = false;
  /* صفحة الدرس بتتبدّل جوه نفس العنصر، فموضع السكرول بيفضل من الدرس اللي قبله.
     بنرجّعه لأول الصفحة أول ما الدرس يتغيّر أو أول ما الصفحة تفتح، عشان الزرار
     يبان فوق. مش بنلمس السكرول بعد كده عشان ما نقطعش قفزة الزرار. */
  function resetScrollOnNewLesson() {
    var fb = focusBody();
    var open = overlayOpen();
    if (!fb) { wasOpen = open; return; }
    var t = document.getElementById('focus-title');
    var title = t ? t.textContent : '';
    var fresh = (open && !wasOpen) || title !== lastTitle;
    wasOpen = open;
    lastTitle = title;
    if (open && fresh) fb.scrollTop = 0;
  }

  function pass() {
    try { dedupe(); } catch (e) {}
    try { resetScrollOnNewLesson(); } catch (e) {}
    try { addButton(); } catch (e) {}
    try { addBadges(); } catch (e) {}
  }

  var pending = null;
  function later() {
    if (pending) return;
    pending = setTimeout(function () { pending = null; pass(); }, 120);
  }

  function bindNav() {
    /* القايمة الجانبية بقت مربوطة في المحرك بالكامل، فبناخد الضغطة قبلها
       (مرحلة capture) عشان شاشة المعامل تفتح بدل ما المحرك يعمل رندر لصفحة تانية. */
    document.addEventListener('click', function (ev) {
      var t = ev.target;
      var hit = null;
      while (t && t !== document) {
        if (t.getAttribute && t.hasAttribute && t.hasAttribute('data-lab-nav')) { hit = t; break; }
        t = t.parentNode;
      }
      if (!hit) return;
      ev.preventDefault();
      ev.stopPropagation();
      showLabs();
    }, true);
  }

  /* زرار «المعامل» في القايمة الجانبية: بيتعمل هنا عشان يتحمّل مع الطبقة نفسها،
     وجنب «المواد» مباشرة. مش بنستخدم data-route عشان المحرك ما يحاولش يرسمه. */
  function addNavItem() {
    if (document.querySelector('[data-lab-nav]')) return;
    var nav = document.getElementById('nav');
    if (!nav) return;
    var ref = nav.querySelector('[data-route="subjects"]');
    var b = document.createElement('button');
    b.className = 'nav-item';
    b.setAttribute('data-lab-nav', '1');
    b.setAttribute('aria-label', 'المعامل التفاعلية');
    b.innerHTML = '<span class="ic">⚗</span> المعامل';
    if (ref && ref.parentNode === nav) nav.insertBefore(b, ref.nextSibling);
    else nav.appendChild(b);
  }

  function boot() {
    addNavItem();
    bindNav();
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape') closeLabs();
    }, true);
    pass();
    try {
      var mo = new MutationObserver(later);
      mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
    } catch (e) {}
    [300, 900, 2000].forEach(function (ms) { setTimeout(pass, ms); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.AzharLabEntry = { pass: pass, jump: jump, show: showLabs, open: openLab, labs: LABS };
})();
