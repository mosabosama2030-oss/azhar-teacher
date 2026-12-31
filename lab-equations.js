/* =====================================================================
   lab-equations — معمل كتابة وموازنة المعادلات
   ---------------------------------------------------------------------
   الطالبة بتكتب معاملات كل مادة (١، ٢، ٣ …) وتشوف ذرات كل عنصر على الناحيتين
   بتتغير لحظة بلحظة، ولما العددين يتساووا المعادلة تبقى موزونة.
   كل معادلة هنا من كتاب العلوم — الثالث الإعدادي — الترم الأول 2026/2027،
   ومكتوب معاها نوعها وصفحتها في الكتاب.
   ملف مستقل: لا مكتبات، ولا تعديل على أي ملف محرك.
   الاستخدام:  <script src="lab-equations.js"></script>
               <div data-science-lab="lab-equations"></div>
   أو:  AzharScience.labs['lab-equations'].mount(el)
   ===================================================================== */
(function () {
  'use strict';

  var NS = (window.AzharScience = window.AzharScience || { labs: {}, widgets: {} });
  if (!NS.labs) NS.labs = {};

  var CSS_ID = 'azs-eq-css';
  var CSS = '' +
    '.azeq{font-family:inherit;color:inherit}' +
    '.azeq-card{background:rgba(255,255,255,.05);border:1px solid rgba(239,220,166,.25);border-radius:14px;padding:16px}' +
    '.azeq-h{color:#efdca6;font-weight:700;font-size:16px;margin:0 0 6px}' +
    '.azeq-sub{margin:0 0 14px;font-size:13px;line-height:1.85;opacity:.85}' +
    '.azeq-eq{display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center;justify-content:center;background:rgba(0,0,0,.18);border-radius:12px;padding:14px;margin:0 0 14px;direction:ltr}' +
    '.azeq-sp{display:flex;align-items:center;gap:4px}' +
    '.azeq-co{width:46px;padding:6px;text-align:center;border-radius:8px;border:1px solid rgba(239,220,166,.5);background:rgba(255,255,255,.08);color:inherit;font-family:inherit;font-size:16px;font-weight:700}' +
    '.azeq-f{font-size:20px;font-weight:700;letter-spacing:.5px}' +
    '.azeq-plus{font-size:18px;opacity:.7}' +
    '.azeq-arrow{font-size:20px;opacity:.85;margin:0 4px}' +
    '.azeq-tbl{width:100%;border-collapse:collapse;font-size:13.5px}' +
    '.azeq-tbl th,.azeq-tbl td{padding:7px 8px;border-bottom:1px solid rgba(255,255,255,.1);text-align:center}' +
    '.azeq-tbl th:first-child,.azeq-tbl td:first-child{text-align:start}' +
    '.azeq-ok{color:#7fd39b;font-weight:700}' +
    '.azeq-no{color:#e39a86;font-weight:700}' +
    '.azeq-row{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin:14px 0 0}' +
    '.azeq-btn{padding:9px 16px;border-radius:10px;border:1px solid #efdca6;background:rgba(239,220,166,.2);color:inherit;font-family:inherit;font-weight:700;cursor:pointer}' +
    '.azeq-btn.ghost{border-color:rgba(255,255,255,.25);background:transparent;font-weight:400}' +
    '.azeq-feed{margin:12px 0 0;font-size:13.5px;line-height:1.95;min-height:24px}' +
    '.azeq-src{margin:12px 0 0;font-size:11.5px;opacity:.6;line-height:1.7}';

  /* side: 'l' متفاعلات، 'r' نواتج — الطاقة مش مادة فمش داخلة الموازنة */
  var EQUATIONS = [
    { page: 'ص٤', type: 'اتحاد مباشر',
      l: ['Mg', 'O₂'], r: ['MgO'] },
    { page: 'ص٤', type: 'اتحاد مباشر',
      l: ['Fe', 'O₂'], r: ['Fe₃O₄'] },
    { page: 'ص٤', type: 'اتحاد مباشر',
      l: ['Cu', 'O₂'], r: ['CuO'] },
    { page: 'ص٤', type: 'انحلال حراري',
      l: ['HgO'], r: ['Hg', 'O₂'] },
    { page: 'ص٥', type: 'انحلال حراري',
      l: ['CaCO₃'], r: ['CaO', 'CO₂'] },
    { page: 'ص٥', type: 'إحلال بسيط',
      l: ['Mg', 'HCl'], r: ['MgCl₂', 'H₂'] },
    { page: 'ص٧', type: 'إحلال بسيط',
      l: ['Na', 'H₂O'], r: ['NaOH', 'H₂'] },
    { page: 'ص٨', type: 'إحلال بسيط',
      l: ['Zn', 'CuSO₄'], r: ['ZnSO₄', 'Cu'] },
    { page: 'ص١٠', type: 'إحلال مزدوج (تعادل)',
      l: ['NaOH', 'HCl'], r: ['NaCl', 'H₂O'] },
    { page: 'ص١٠', type: 'إحلال مزدوج',
      l: ['HCl', 'Na₂CO₃'], r: ['NaCl', 'H₂O', 'CO₂'] },
    { page: 'ص١١', type: 'إحلال مزدوج (ترسيب)',
      l: ['AgNO₃', 'NaCl'], r: ['NaNO₃', 'AgCl'] }
  ];

  var AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
  function arNum(n) { return String(n).replace(/[0-9]/g, function (d) { return AR_DIGITS.charAt(+d); }); }

  /* فك الصيغة لذرات: Mg, O₂, Fe₃O₄, CaCO₃, Na₂CO₃, CuSO₄, AgNO₃, CH₄ … */
  function atomsOf(formula) {
    var s = String(formula).replace(/[₀-₉]/g, function (c) { return String('₀₁₂₃₄₅₆₇₈₉'.indexOf(c)); });
    var out = {}, re = /([A-Z][a-z]?)(\d*)/g, m;
    while ((m = re.exec(s))) {
      if (!m[1]) continue;
      out[m[1]] = (out[m[1]] || 0) + (m[2] ? parseInt(m[2], 10) : 1);
    }
    return out;
  }

  function h(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }
  function styleOnce() {
    if (document.getElementById(CSS_ID)) return;
    var st = document.createElement('style');
    st.id = CSS_ID;
    st.textContent = CSS;
    document.head.appendChild(st);
  }
  function gcd(a, b) { return b ? gcd(b, a % b) : a; }

  function mount(root) {
    if (!root) return;
    styleOnce();
    root.innerHTML = '';

    var idx = 0;
    var coef = [];          /* معاملات كل المواد بالترتيب: متفاعلات ثم نواتج */

    var box = h('div', 'azeq');
    var card = h('div', 'azeq-card');
    card.appendChild(h('div', 'azeq-h', 'معمل الموازنة'));
    card.appendChild(h('p', 'azeq-sub',
      'المعادلة لازم يكون فيها نفس عدد ذرات كل عنصر على الناحيتين. غيّر المعاملات (اللي قبل كل صيغة) لحد ما الأعداد تتساوى، وبعدين اضغط «تحقق».'));

    var eqRow = h('div', 'azeq-eq');
    card.appendChild(eqRow);

    var tbl = h('table', 'azeq-tbl');
    card.appendChild(tbl);

    var row = h('div', 'azeq-row');
    var checkBtn = h('button', 'azeq-btn', 'تحقق');
    checkBtn.type = 'button';
    var resetBtn = h('button', 'azeq-btn ghost', 'إعادة');
    resetBtn.type = 'button';
    var nextBtn = h('button', 'azeq-btn ghost', 'معادلة تانية');
    nextBtn.type = 'button';
    row.appendChild(checkBtn);
    row.appendChild(resetBtn);
    row.appendChild(nextBtn);
    card.appendChild(row);

    var feed = h('div', 'azeq-feed', '');
    card.appendChild(feed);

    card.appendChild(h('p', 'azeq-src',
      'المعادلات ونوعها وأرقام صفحاتها من كتاب العلوم (اكتشف وتعلم) — الصف الثالث الإعدادي — الترم الأول 2026/2027. الطاقة مش مادة، فمش بتتحسب في الموازنة.'));

    box.appendChild(card);
    root.appendChild(box);

    function counts() {
      var L = {}, R = {}, eq = EQUATIONS[idx];
      eq.l.forEach(function (f, i) {
        var a = atomsOf(f), c = coef[i];
        Object.keys(a).forEach(function (k) { L[k] = (L[k] || 0) + a[k] * c; });
      });
      eq.r.forEach(function (f, i) {
        var a = atomsOf(f), c = coef[eq.l.length + i];
        Object.keys(a).forEach(function (k) { R[k] = (R[k] || 0) + a[k] * c; });
      });
      var els = Object.keys(L);
      Object.keys(R).forEach(function (k) { if (els.indexOf(k) < 0) els.push(k); });
      return { L: L, R: R, els: els };
    }

    function isBalanced() {
      var c = counts();
      return c.els.every(function (k) { return (c.L[k] || 0) === (c.R[k] || 0); });
    }

    function paint() {
      var eq = EQUATIONS[idx], c = counts();
      eqRow.innerHTML = '';

      function species(list, offset) {
        list.forEach(function (f, i) {
          if (i > 0) eqRow.appendChild(h('span', 'azeq-plus', '+'));
          var wrap = h('span', 'azeq-sp');
          var inp = document.createElement('input');
          inp.type = 'number';
          inp.min = '1';
          inp.max = '9';
          inp.className = 'azeq-co';
          inp.value = String(coef[offset + i]);
          inp.setAttribute('aria-label', 'معامل ' + f);
          inp.oninput = function () {
            var v = parseInt(inp.value, 10);
            coef[offset + i] = (isNaN(v) || v < 1) ? 1 : Math.min(v, 9);
            paintTable();
          };
          wrap.appendChild(inp);
          var fEl = h('span', 'azeq-f', f);
          fEl.setAttribute('dir', 'ltr');
          wrap.appendChild(fEl);
          eqRow.appendChild(wrap);
        });
      }
      species(eq.l, 0);
      eqRow.appendChild(h('span', 'azeq-arrow', '→'));
      species(eq.r, eq.l.length);
      paintTable();
    }

    function paintTable() {
      var c = counts();
      tbl.innerHTML = '';
      var head = document.createElement('tr');
      ['العنصر', 'المتفاعلات', 'النواتج', 'الحالة'].forEach(function (t) {
        var th = document.createElement('th');
        th.textContent = t;
        head.appendChild(th);
      });
      tbl.appendChild(head);
      c.els.forEach(function (k) {
        var tr = document.createElement('tr');
        var l = c.L[k] || 0, r = c.R[k] || 0;
        [k, arNum(l), arNum(r)].forEach(function (t, i) {
          var td = document.createElement('td');
          td.textContent = t;
          if (i === 0) td.style.direction = 'ltr';
          tr.appendChild(td);
        });
        var td = document.createElement('td');
        td.textContent = l === r ? 'متساوي ✓' : 'مش متساوي ✗';
        td.className = l === r ? 'azeq-ok' : 'azeq-no';
        tr.appendChild(td);
        tbl.appendChild(tr);
      });
    }

    function reset() {
      var eq = EQUATIONS[idx];
      coef = [];
      for (var i = 0; i < eq.l.length + eq.r.length; i++) coef.push(1);
      feed.textContent = '';
      paint();
    }

    checkBtn.onclick = function () {
      var eq = EQUATIONS[idx];
      if (!isBalanced()) {
        var c = counts();
        var bad = c.els.filter(function (k) { return (c.L[k] || 0) !== (c.R[k] || 0); });
        feed.textContent = 'لسه مش موزونة: عندك اختلاف في ' + bad.join(' و') +
          '. عدّل المعاملات لحد ما عدد الذرات يتساوى على الناحيتين.';
        return;
      }
      var g = coef.reduce(function (a, b) { return gcd(a, b); }, coef[0]);
      feed.textContent = 'المعادلة موزونة ✓ نوعها: ' + eq.type + ' (' + eq.page + ').' +
        (g > 1 ? ' بس دي مضاعفة: اقسم كل المعاملات على ' + arNum(g) + ' توصل لأصغر أعداد صحيحة.' : ' ودي أصغر أعداد صحيحة.');
    };

    resetBtn.onclick = reset;
    nextBtn.onclick = function () {
      idx = (idx + 1) % EQUATIONS.length;
      reset();
    };

    reset();
  }

  NS.labs['lab-equations'] = {
    id: 'lab-equations',
    title: 'معمل الموازنة',
    unit: 'الوحدة الأولى — التفاعلات الكيميائية وآثارها البيئية',
    mount: mount
  };

  function auto() {
    var nodes = document.querySelectorAll('[data-science-lab="lab-equations"]');
    for (var i = 0; i < nodes.length; i++) mount(nodes[i]);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto);
  else auto();
})();
