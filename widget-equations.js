/* =====================================================================
   ودجت المعادلات الكيميائية — «اكتبيها ووازنيها»
   ملف مستقل: لا مكتبات خارجية، ولا شبكة، ولا لمس أي ملف من ملفات المحرك.
   الاستخدام عند الدمج (أي واحدة من التلاتة):
     <script src="widget-equations.js"></script>
     <div data-science-widget="widget-equations"></div>
   أو:  <div data-equations-widget></div>
   أو:  <div data-science-lab="lab-equations"></div>
   أو بالنداء المباشر:  AzharScience.widgets['widget-equations'].mount(el)

   المصدر الوحيد لكل معادلة هنا: كتاب العلوم «اكتشف وتعلم» — الصف الثالث
   الإعدادي — الفصل الدراسي الأول 2026/2027 — وزارة التربية والتعليم،
   الوحدة الأولى، الدرس الأول (ص٣–١٩)، على نسخة الوزارة الرسمية:
   https://elearnningcontent.blob.core.windows.net/elearnningcontent/2026_2027/
   Prepratory/Prepratory3/Term1/StudentBook/Science_AR_Prp3_Tr1.pdf
   كل معادلة معاها رقم صفحتها المطبوعة في الكتاب، وبنفس صورتها في الكتاب
   (رموز الحالة (s)(l)(g)(aq)(v)، والسهم وعليه Δ أو dil، و↑ للغاز و↓ للراسب).
   ===================================================================== */
(function () {
  'use strict';
  var NS = (window.AzharScience = window.AzharScience || { labs: {}, widgets: {} });
  if (!NS.widgets) NS.widgets = {};
  if (!NS.labs) NS.labs = {};
  var ID = 'widget-equations';
  var LS = 'azhar.eq.v1';

  /* ------------------------------- أدوات ------------------------------- */
  function h(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }
  function clear(n) { while (n.firstChild) n.removeChild(n.firstChild); }
  function txt(n, s) { n.appendChild(document.createTextNode(s)); return n; }

  /* --------------------------- بيانات المعادلات --------------------------- */
  /* left / right: [صيغة, رمز الحالة].  coef: معاملات الكتاب نفسها.
     mark: علامة الكتاب بعد الناتج (↑ غاز، ↓ راسب).  heat: '+ حرارة' في الكتاب.
     arrow: شرط فوق السهم كما في الكتاب (Δ تسخين، dil مخفف). */
  var EQ = {
    'mg-o2': { page: 'ص٤', arrow: 'Δ', left: [['Mg', 's'], ['O2', 'g']], right: [['MgO', 's']], coef: [2, 1, 2],
      type: 'اتحاد مباشر', note: 'الماغنسيوم يشتعل بلهب أبيض ساطع ويتكون مسحوق أبيض هو أكسيد الماغنسيوم.' },
    'cu-o2': { page: 'ص٤', arrow: 'Δ', left: [['Cu', 's'], ['O2', 'g']], right: [['CuO', 's']], coef: [2, 1, 2],
      type: 'اتحاد مباشر', note: 'النحاس لا يحترق بلهب مرئي، بل تتكون على سطحه طبقة سوداء من أكسيد النحاس.' },
    'fe-o2': { page: 'ص٤', arrow: 'Δ', left: [['Fe', 's'], ['O2', 'g']], right: [['Fe3O4', 's']], coef: [3, 2, 1],
      type: 'اتحاد مباشر', note: 'الصوف الفولاذي يحترق بشرر، وينتج أكسيد الحديد المغناطيسي.' },
    'hgo': { page: 'ص٤', arrow: 'Δ', left: [['HgO', 's']], right: [['Hg', 'l'], ['O2', 'g']], coef: [2, 2, 1], mark: [null, '↑'],
      type: 'انحلال حراري', note: 'أكسيد الزئبق الأحمر يتفكك بالتسخين إلى زئبق سائل وغاز أكسجين.' },
    'caco3': { page: 'ص٥', arrow: 'Δ', left: [['CaCO3', 's']], right: [['CaO', 's'], ['CO2', 'g']], coef: [1, 1, 1], mark: [null, '↑'],
      type: 'انحلال حراري', note: 'كربونات الكالسيوم تتفكك بالتسخين إلى أكسيد كالسيوم وثاني أكسيد كربون.' },
    'mg-hcl': { page: 'ص٥', arrow: 'dil', left: [['Mg', 's'], ['HCl', 'aq']], right: [['MgCl2', 'aq'], ['H2', 'g']], coef: [1, 2, 1, 1], mark: [null, null, null, '↑'],
      type: 'إحلال بسيط', note: 'يتصاعد غاز الهيدروجين بفقاعات، ويتكون كلوريد الماغنسيوم في المحلول.' },
    'na-h2o': { page: 'ص٧', arrow: '', left: [['Na', 's'], ['H2O', 'l']], right: [['NaOH', 'aq'], ['H2', 'g']], coef: [2, 2, 2, 1], mark: [null, null, null, '↑'], heat: true,
      type: 'إحلال بسيط', note: 'الصوديوم يحل محل هيدروجين الماء، ويتصاعد الهيدروجين ويتكون هيدروكسيد الصوديوم.' },
    'zn-cuso4': { page: 'ص٨', arrow: '', left: [['Zn', 's'], ['CuSO4', 'aq']], right: [['ZnSO4', 'aq'], ['Cu', 's']], coef: [1, 1, 1, 1], mark: [null, null, null, '↓'],
      type: 'إحلال بسيط', note: 'يزول اللون الأزرق للمحلول تدريجيًا ويترسب نحاس أحمر.' },
    'naoh-hcl': { page: 'ص١٠', arrow: 'dil', left: [['NaOH', 'aq'], ['HCl', 'aq']], right: [['NaCl', 'aq'], ['H2O', 'l']], coef: [1, 1, 1, 1],
      type: 'إحلال مزدوج (تعادل)', note: 'تفاعل حمض مع قلوي، ينتج ملح وماء، ويسمى تفاعل التعادل.' },
    'na2co3-hcl': { page: 'ص١٠', arrow: 'dil', left: [['Na2CO3', 's'], ['HCl', 'aq']], right: [['NaCl', 'aq'], ['H2O', 'l'], ['CO2', 'g']], coef: [1, 2, 2, 1, 1], mark: [null, null, null, null, '↑'],
      type: 'إحلال مزدوج', note: 'يتصاعد غاز ثاني أكسيد الكربون، وينتج ملح وماء.' },
    'agno3-nacl': { page: 'ص١١', arrow: '', left: [['AgNO3', 'aq'], ['NaCl', 'aq']], right: [['NaNO3', 'aq'], ['AgCl', 's']], coef: [1, 1, 1, 1], mark: [null, null, null, '↓'],
      type: 'إحلال مزدوج (ترسيب)', note: 'راسب أبيض من كلوريد الفضة، يتحول إلى البنفسجي عند تعرضه للضوء.' },
    'c-o2': { page: 'ص١٨', arrow: 'Δ', left: [['C', 's'], ['O2', 'g']], right: [['CO2', 'g']], coef: [1, 1, 1],
      type: 'احتراق تام', note: 'يتوهج الفحم ويتصاعد غاز ثاني أكسيد الكربون.' },
    'ch4-full': { page: 'ص١٩', arrow: 'Δ', left: [['CH4', 'g'], ['O2', 'g']], right: [['CO2', 'g'], ['H2O', 'v']], coef: [1, 2, 1, 2], heat: true,
      type: 'احتراق تام', note: 'في وفرة من الأكسجين: لهب أزرق، وينتج ثاني أكسيد كربون وبخار ماء وطاقة.' },
    'ch4-co': { page: 'ص١٩', arrow: 'Δ', left: [['CH4', 'g'], ['O2', 'g']], right: [['CO', 'g'], ['H2O', 'v']], coef: [2, 3, 2, 4], heat: true,
      type: 'احتراق غير تام', note: 'نقص الأكسجين ينتج أول أكسيد كربون، وهو غاز سام.' },
    'ch4-soot': { page: 'ص١٩', arrow: 'Δ', left: [['CH4', 'g'], ['O2', 'g']], right: [['C', 's'], ['H2O', 'v']], coef: [1, 1, 1, 2], heat: true,
      type: 'احتراق غير تام', note: 'نقص شديد في الأكسجين ينتج سخامًا أسود.' }
  };

  var STATE_AR = { s: 'صلب', l: 'سائل', g: 'غاز', aq: 'محلول مائي', v: 'بخار ماء' };
  var STATE_SYM = { s: '(s)', l: '(l)', g: '(g)', aq: '(aq)', v: '(v)' };

  /* أسماء المواد بالعربي كما في الكتاب — لعرض المعادلة محلولة بالكلام */
  var NAME = {
    Mg: 'ماغنسيوم', Cu: 'نحاس', Fe: 'حديد', HgO: 'أكسيد زئبق أحمر', Hg: 'زئبق', O2: 'أكسجين',
    MgO: 'أكسيد ماغنسيوم', CuO: 'أكسيد نحاس', Fe3O4: 'أكسيد حديد مغناطيسي', CaCO3: 'كربونات كالسيوم',
    CaO: 'أكسيد كالسيوم', CO2: 'ثاني أكسيد كربون', HCl: 'حمض هيدروكلوريك', MgCl2: 'كلوريد ماغنسيوم',
    H2: 'هيدروجين', Na: 'صوديوم', H2O: 'ماء', NaOH: 'هيدروكسيد صوديوم', Zn: 'خارصين (زنك)',
    CuSO4: 'كبريتات نحاس', ZnSO4: 'كبريتات خارصين', Cu2: 'نحاس', NaCl: 'كلوريد صوديوم',
    Na2CO3: 'كربونات صوديوم', AgNO3: 'نترات فضة', NaNO3: 'نترات صوديوم', AgCl: 'كلوريد فضة',
    C: 'كربون', CH4: 'ميثان', CO: 'أول أكسيد كربون'
  };
  function nameOf(f) { return NAME[f] || f; }

  /* --------------------------- قراءة الصيغة --------------------------- */
  function atoms(formula) {
    var out = {}, re = /([A-Z][a-z]?)(\d*)/g, m;
    while ((m = re.exec(formula))) {
      var el = m[1], n = m[2] ? parseInt(m[2], 10) : 1;
      out[el] = (out[el] || 0) + n;
    }
    return out;
  }
  function elementOrder(eq) {
    var seen = {}, order = [], i, k, list = eq.left.concat(eq.right);
    for (i = 0; i < list.length; i++) {
      var a = atoms(list[i][0]);
      for (k in a) if (a.hasOwnProperty(k) && !seen[k]) { seen[k] = 1; order.push(k); }
    }
    return order;
  }
  function sideCounts(eq, side, coefs) {
    var total = {}, list = side === 'left' ? eq.left : eq.right, i, k, a, n;
    for (i = 0; i < list.length; i++) {
      a = atoms(list[i][0]);
      n = coefs[i] || 1;
      for (k in a) if (a.hasOwnProperty(k)) total[k] = (total[k] || 0) + a[k] * n;
    }
    return total;
  }
  function sideTotal(counts) { var t = 0, k; for (k in counts) if (counts.hasOwnProperty(k)) t += counts[k]; return t; }

  /* --------------------------- رسم الصيغة --------------------------- */
  /* يحوّل H2O إلى H مع رقم سفلي 2 ثم O. و(s) تُكتب صغيرة زي الكتاب. */
  function formulaNode(formula, state, opts) {
    opts = opts || {};
    var span = h('span', 'azeq-f');
    var re = /([A-Z][a-z]?)(\d*)/g, m, last = 0;
    while ((m = re.exec(formula))) {
      if (m.index > last) span.appendChild(document.createTextNode(formula.slice(last, m.index)));
      span.appendChild(document.createTextNode(m[1]));
      if (m[2]) span.appendChild(h('sub', null, m[2]));
      last = re.lastIndex;
    }
    if (last < formula.length) span.appendChild(document.createTextNode(formula.slice(last)));
    if (state && !opts.noState) span.appendChild(h('sub', 'azeq-st', STATE_SYM[state] || ('(' + state + ')')));
    return span;
  }

  function coefNode(n) { return h('span', 'azeq-coef', String(n)); }

  /* معادلة كاملة كما في الكتاب — لصفحة الحل ولعرض الرموز */
  function equationNode(eq, opts) {
    opts = opts || {};
    var row = h('div', 'azeq-eq');
    var i;
    var useCoef = opts.coefs || eq.coef;
    for (i = 0; i < eq.left.length; i++) {
      if (i) row.appendChild(h('span', 'azeq-op', '+'));
      if (useCoef[i] !== 1) row.appendChild(coefNode(useCoef[i]));
      row.appendChild(formulaNode(eq.left[i][0], opts.noState ? null : eq.left[i][1]));
    }
    var ar = h('span', 'azeq-arrow');
    if (eq.arrow) ar.appendChild(h('i', 'azeq-cond', eq.arrow === 'dil' ? 'dil' : 'Δ'));
    ar.appendChild(h('span', 'azeq-arr', '⟶'));
    row.appendChild(ar);
    var off = eq.left.length;
    for (i = 0; i < eq.right.length; i++) {
      if (i) row.appendChild(h('span', 'azeq-op', '+'));
      if (useCoef[off + i] !== 1) row.appendChild(coefNode(useCoef[off + i]));
      row.appendChild(formulaNode(eq.right[i][0], opts.noState ? null : eq.right[i][1]));
      if (eq.mark && eq.mark[i]) row.appendChild(h('span', 'azeq-mark', eq.mark[i]));
    }
    if (eq.heat) { row.appendChild(h('span', 'azeq-op', '+')); row.appendChild(h('span', 'azeq-heat', 'حرارة')); }
    return row;
  }

  /* -------------------------------- التنسيق -------------------------------- */
  var CSS = [
    '.azeq{--em:#0c3a2d;--em2:#15523f;--em3:#1d6b52;--gold:#c8a53c;--gold2:#efdca6;--cream:#f7f4ec;',
    '--paper:#fff;--ink:#12211b;--muted:#6c7c74;--line:#e6e1d3;--danger:#b4452f;--ok:#2f7d5d;',
    'font-family:"Segoe UI",Tahoma,"Cairo","Noto Naskh Arabic",sans-serif;color:var(--ink);direction:rtl;',
    'text-align:right;background:var(--paper);border:1px solid var(--line);border-radius:20px;padding:16px;}',
    '.azeq *{box-sizing:border-box;}',
    '.azeq-hd{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:0 0 4px;}',
    '.azeq-tag{background:var(--cream);border:1px solid var(--line);color:var(--em);font-size:11px;',
    'padding:3px 9px;border-radius:999px;}',
    '.azeq-ttl{font-weight:800;font-size:17px;color:var(--em);}',
    '.azeq-sb{font-size:12.5px;color:var(--muted);line-height:1.75;margin:2px 0 12px;}',
    '.azeq-hud{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 12px;}',
    '.azeq-chip{display:flex;align-items:center;gap:6px;background:var(--cream);border:1px solid var(--line);',
    'border-radius:12px;padding:6px 11px;font-size:12px;font-weight:700;color:var(--em2);}',
    '.azeq-chip b{color:var(--gold);font-size:14px;font-variant-numeric:tabular-nums;}',
    '.azeq-rail{display:flex;flex-wrap:wrap;gap:6px;padding:0 0 10px;margin:0 0 12px;border-bottom:1px solid var(--line);}',
    '.azeq-st{flex:0 0 auto;border:1px solid var(--line);background:var(--cream);border-radius:12px;padding:7px 10px;',
    'font-family:inherit;font-size:11.5px;font-weight:700;color:var(--em2);cursor:pointer;display:flex;gap:5px;align-items:center;}',
    '.azeq-st .n{width:17px;height:17px;border-radius:50%;background:#fff;border:1px solid var(--line);',
    'display:inline-flex;align-items:center;justify-content:center;font-size:10px;}',
    '.azeq-st.on{background:var(--em);border-color:var(--em);color:#fff;}',
    '.azeq-st.on .n{background:var(--gold);border-color:var(--gold);color:#3a2c05;}',
    '.azeq-st.done .n{background:var(--ok);border-color:var(--ok);color:#fff;}',
    '.azeq-st.lock{opacity:.5;cursor:not-allowed;}',
    '.azeq-card{background:var(--cream);border:1px solid var(--line);border-radius:16px;padding:14px;margin:0 0 12px;}',
    '.azeq-card h4{margin:0 0 6px;font-size:14.5px;color:var(--em);}',
    '.azeq-card p{margin:0;font-size:13px;line-height:1.85;color:#243a31;}',
    '.azeq-eq{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:6px;direction:ltr;',
    'background:var(--paper);border:1px dashed var(--line);border-radius:14px;padding:12px 8px;margin:8px 0;',
    'font-family:"Segoe UI",Tahoma,sans-serif;font-size:20px;font-weight:800;color:var(--em);letter-spacing:.3px;}',
    '.azeq-f{white-space:nowrap;}',
    '.azeq-f sub{font-size:.62em;font-weight:700;}',
    '.azeq-f sub.azeq-st{color:var(--muted);font-size:.55em;}',
    '.azeq-coef{color:var(--gold);margin-inline-end:2px;font-variant-numeric:tabular-nums;}',
    '.azeq-op{color:var(--muted);font-weight:700;}',
    '.azeq-mark{color:var(--em3);font-weight:800;}',
    '.azeq-heat{color:var(--gold);font-size:.72em;font-weight:800;font-family:"Segoe UI",Tahoma,sans-serif;}',
    '.azeq-arrow{display:inline-flex;flex-direction:column;align-items:center;line-height:1;margin:0 4px;}',
    '.azeq-cond{font-style:normal;font-size:10.5px;color:var(--danger);font-weight:800;margin-bottom:1px;}',
    '.azeq-arr{font-size:20px;color:var(--em);}',
    '.azeq-parts{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;direction:ltr;margin:6px 0 10px;}',
    '.azeq-part{border:1px solid var(--line);background:var(--paper);border-radius:12px;padding:8px 10px;',
    'font-family:"Segoe UI",Tahoma,sans-serif;font-size:17px;font-weight:800;color:var(--em);cursor:pointer;',
    'transition:.15s;min-width:44px;text-align:center;}',
    '.azeq-part:hover{border-color:var(--gold);background:#fdf8e9;}',
    '.azeq-part.hit{background:var(--gold2);border-color:var(--gold);}',
    '.azeq-part.want{animation:azeqPulse 1s ease-in-out infinite;}',
    '@keyframes azeqPulse{0%,100%{box-shadow:0 0 0 0 rgba(200,165,60,.55);}50%{box-shadow:0 0 0 7px rgba(200,165,60,0);}}',
    '.azeq-say{background:var(--paper);border:1px solid var(--line);border-radius:14px;padding:11px 13px;',
    'font-size:13px;line-height:1.85;margin:8px 0 0;display:none;}',
    '.azeq-say.show{display:block;}',
    '.azeq-say.ok{background:#eef7f2;border-color:#cbe7d9;color:#1d5b43;}',
    '.azeq-say.bad{background:#fdf3ef;border-color:#f0d6cb;color:#8a3a27;}',
    '.azeq-say b{color:inherit;}',
    '.azeq-btns{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;}',
    '.azeq-btn{border:0;border-radius:12px;background:var(--em);color:#fff;font-family:inherit;font-size:13.5px;',
    'font-weight:800;padding:10px 18px;cursor:pointer;transition:.15s;}',
    '.azeq-btn:hover{background:var(--em3);}',
    '.azeq-btn.ghost{background:transparent;border:1px solid var(--line);color:var(--em2);}',
    '.azeq-btn.gold{background:var(--gold);color:#3a2c05;}',
    '.azeq-btn:disabled{opacity:.45;cursor:not-allowed;}',
    '.azeq-grid2{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;}',
    '.azeq-state{border:1px solid var(--line);background:var(--paper);border-radius:14px;padding:10px;text-align:center;}',
    '.azeq-state .sym{display:block;direction:ltr;font-size:20px;font-weight:800;color:var(--em);}',
    '.azeq-state .nm{display:block;font-size:11.5px;color:var(--muted);margin-top:3px;}',
    '.azeq-opt{display:block;width:100%;text-align:right;border:1px solid var(--line);background:var(--cream);',
    'border-radius:12px;padding:10px 12px;margin:0 0 7px;font-family:inherit;font-size:13px;cursor:pointer;color:var(--ink);}',
    '.azeq-opt:hover{background:#fff;border-color:var(--em3);}',
    '.azeq-opt.ok{background:#e8f4ee;border-color:var(--ok);color:#1d5a41;font-weight:800;}',
    '.azeq-opt.bad{background:#fbeae5;border-color:var(--danger);color:#8f3323;}',
    '.azeq-bal{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;align-items:center;direction:ltr;margin:4px 0 10px;}',
    '.azeq-sp{background:var(--paper);border:1px solid var(--line);border-radius:14px;padding:5px 4px 4px;text-align:center;min-width:56px;}',
    '.azeq-grp{display:flex;align-items:center;gap:4px;}',
    '.azeq-sp .f{font-family:"Segoe UI",Tahoma,sans-serif;font-size:17px;font-weight:800;color:var(--em);direction:ltr;display:block;margin:0 0 6px;}',
    '.azeq-step{display:flex;align-items:center;justify-content:center;gap:3px;}',
    '.azeq-step button{width:21px;height:21px;border-radius:7px;border:1px solid var(--line);background:var(--cream);',
    'color:var(--em);font-family:inherit;font-size:16px;font-weight:800;line-height:1;cursor:pointer;padding:0;}',
    '.azeq-step button:hover{background:var(--gold2);border-color:var(--gold);}',
    '.azeq-step button:disabled{opacity:.35;cursor:not-allowed;}',
    '.azeq-step .v{min-width:20px;text-align:center;font-size:16px;font-weight:800;color:var(--gold);font-variant-numeric:tabular-nums;}',
    '.azeq-sp.plus{min-width:34px;border:0;background:transparent;padding:0;display:flex;align-items:center;justify-content:center;font-size:18px;color:var(--muted);}',
    '.azeq-qeq{direction:ltr;unicode-bidi:isolate;text-align:center;background:var(--cream);border:1px solid var(--line);border-radius:12px;padding:8px 6px;margin:2px 0 10px;}',
    '.azeq-qeq .azeq-eq{margin:0;font-size:17px;}',
    '.azeq-tally{width:100%;border-collapse:collapse;font-size:12.5px;margin:6px 0 2px;}',
    '.azeq-tally th,.azeq-tally td{border:1px solid var(--line);padding:6px 8px;text-align:center;}',
    '.azeq-tally th{background:var(--cream);color:var(--em2);font-size:11.5px;font-weight:800;}',
    '.azeq-tally td.el{direction:ltr;font-weight:800;color:var(--em);font-family:"Segoe UI",Tahoma,sans-serif;}',
    '.azeq-tally td.num{font-variant-numeric:tabular-nums;font-weight:800;}',
    '.azeq-tally tr.eq td.num{color:var(--ok);}',
    '.azeq-tally tr.neq td.num{color:var(--danger);}',
    '.azeq-tally .mk{font-size:12px;}',
    '.azeq-star{display:inline-block;color:#d9d3c2;font-size:15px;margin-inline-start:2px;}',
    '.azeq-star.on{color:var(--gold);}',
    '.azeq-stars{display:flex;gap:2px;align-items:center;}',
    '.azeq-win{background:linear-gradient(160deg,#0c3a2d,#15523f);border-radius:16px;padding:14px;color:#eaf2ee;margin:10px 0 0;}',
    '.azeq-win h5{margin:0 0 6px;font-size:15px;color:var(--gold2);}',
    '.azeq-win p{margin:0;font-size:13px;line-height:1.85;color:#dcebe4;}',
    '.azeq-win .eqbox{background:rgba(255,255,255,.06);border-radius:12px;padding:8px;margin:8px 0 6px;}',
    '.azeq-win .azeq-eq{background:transparent;border:0;color:#fff;margin:0;font-size:18px;}',
    '.azeq-win .azeq-coef{color:var(--gold2);}',
    '.azeq-win .azeq-arr,.azeq-win .azeq-f{color:#fff;}',
    '.azeq-win .azeq-f sub.azeq-st{color:#a9c6ba;}',
    '.azeq-win .azeq-mark{color:var(--gold2);}',
    '.azeq-win .azeq-cond{color:#f0a58f;}',
    '.azeq-src{font-size:10.5px;color:var(--muted);margin:8px 0 0;line-height:1.7;}',
    '.azeq-flame{display:inline-block;width:11px;height:11px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);',
    'background:linear-gradient(135deg,#e9a13b,#c8a53c);}',
    '.azeq-cert{background:linear-gradient(160deg,#fdf8e9,#f7f4ec);border:1px solid var(--gold2);border-radius:16px;padding:16px;}',
    '.azeq-cert ul{margin:8px 0 0;padding-inline-start:20px;font-size:13px;line-height:2;}',
    '.azeq-cert li b{color:var(--em2);}'
  ].join('');

  /* -------------------------------- الحالة -------------------------------- */
  var STAGES = [
    { id: 'read', title: 'شكل المعادلة', kind: 'read' },
    { id: 'states', title: 'رموز الحالة', kind: 'states' },
    { id: 'why', title: 'ليه نوازن؟', kind: 'why' },
    { id: 'l1', title: 'موازنة ١', kind: 'bal', eqs: ['mg-o2', 'cu-o2', 'c-o2', 'caco3'] },
    { id: 'l2', title: 'موازنة ٢', kind: 'bal', eqs: ['fe-o2', 'hgo', 'mg-hcl', 'naoh-hcl'] },
    { id: 'l3', title: 'موازنة ٣', kind: 'bal', eqs: ['na-h2o', 'zn-cuso4', 'agno3-nacl', 'na2co3-hcl'] },
    { id: 'l4', title: 'موازنة ٤', kind: 'bal', eqs: ['ch4-full', 'ch4-soot', 'ch4-co'] }
  ];

  function fresh() { return { stars: {}, streak: 0, bestStreak: 0, cert: false, cur: null, prog: {}, eq: {} }; }
  function load() {
    try {
      var raw = window.localStorage.getItem(LS);
      if (!raw) return fresh();
      var o = JSON.parse(raw);
      if (!o || typeof o !== 'object') return fresh();
      return { stars: o.stars || {}, streak: o.streak || 0, bestStreak: o.bestStreak || 0,
        cert: !!o.cert, cur: o.cur || null, prog: o.prog || {}, eq: o.eq || {} };
    } catch (e) { return fresh(); }
  }
  function save(S) {
    try { window.localStorage.setItem(LS, JSON.stringify(S)); } catch (e) {}
  }
  function totalStars(S) {
    var t = 0, k;
    for (k in S.stars) if (S.stars.hasOwnProperty(k)) t += S.stars[k];
    return t;
  }
  function unlocked(S, i) { return i === 0 || (S.stars[STAGES[i - 1].id] || 0) > 0; }

  function starsRow(n) {
    var w = h('span', 'azeq-stars');
    for (var i = 0; i < 3; i++) w.appendChild(h('span', 'azeq-star' + (i < n ? ' on' : ''), '★'));
    return w;
  }

  /* -------------------------- محرك أسئلة صغير -------------------------- */
  /* questions: [{q, page, opts:[{label, ok, why}]}] — كل غلطة ليها سبب، مفيش X فاضي */
  function runQuiz(host, questions, onDone) {
    var i = 0, miss = 0, locked = false;
    var qBox = h('div');
    var say = h('div', 'azeq-say');
    var next = h('button', 'azeq-btn gold', 'السؤال اللي بعده');
    next.type = 'button';
    next.style.display = 'none';
    var counter = h('div', 'azeq-src');
    host.appendChild(qBox); host.appendChild(say); host.appendChild(next);

    function step() {
      if (i >= questions.length) {
        host.removeChild(qBox); host.removeChild(say); host.removeChild(next);
        onDone(miss === 0 ? 3 : (miss <= 2 ? 2 : 1));
        return;
      }
      locked = false;
      clear(qBox);
      var Q = questions[i];
      counter.textContent = 'سؤال ' + (i + 1) + ' من ' + questions.length + (Q.page ? ' — الكتاب ' + Q.page : '');
      var card = h('div', 'azeq-card');
      counter.style.margin = '0 0 6px';
      card.appendChild(counter);
      card.appendChild(h('p', null, Q.q));
      if (Q.eqId && EQ[Q.eqId]) {
        var qe = EQ[Q.eqId], qeq = {};
        for (var kk in qe) if (qe.hasOwnProperty(kk)) qeq[kk] = qe[kk];
        qeq.arrow = Q.eqArrow || '';
        var eqBox = h('div', 'azeq-qeq');
        eqBox.appendChild(equationNode(qeq, { coefs: Q.eqCoefs || null }));
        card.appendChild(eqBox);
      }
      qBox.appendChild(card);
      var wrap = h('div');
      Q.opts.forEach(function (o) {
        var b = h('button', 'azeq-opt');
        b.type = 'button';
        if (o.label && typeof o.label === 'object') b.appendChild(o.label); else b.textContent = o.label;
        b.addEventListener('click', function () {
          if (locked) return;
          if (o.ok) {
            locked = true;
            b.className = 'azeq-opt ok';
            say.className = 'azeq-say ok show';
            clear(say); txt(say, 'صح. ' + (o.why || ''));
            next.style.display = 'inline-block';
          } else {
            miss++;
            b.className = 'azeq-opt bad';
            say.className = 'azeq-say bad show';
            clear(say); txt(say, (o.why || 'مش دي.') + ' جرّبي تاني، إنتي قريبة.');
          }
        });
        wrap.appendChild(b);
      });
      qBox.appendChild(wrap);
      next.style.display = 'none';
      say.className = 'azeq-say';
      clear(say);
    }
    next.addEventListener('click', function () { i++; step(); });
    step();
  }

  /* --------------------------- أسئلة «دوسي على» --------------------------- */
  function tapQuiz(host, parts, questions, onDone) {
    var i = 0, miss = 0;
    var head = h('div', 'azeq-card');
    var say = h('div', 'azeq-say');
    host.insertBefore(say, host.firstChild);
    host.insertBefore(head, host.firstChild);

    function step() {
      if (i >= questions.length) {
        host.removeChild(head); host.removeChild(say);
        onDone(miss === 0 ? 3 : (miss <= 2 ? 2 : 1));
        return;
      }
      var Q = questions[i];
      clear(head);
      head.appendChild(h('h4', null, 'سؤال ' + (i + 1) + ' من ' + questions.length + (Q.page ? ' — الكتاب ' + Q.page : '')));
      head.appendChild(h('p', null, Q.q));
      say.className = 'azeq-say';
      clear(say);
      parts.forEach(function (p) {
        p.el.className = p.base + (Q.accept.indexOf(p.key) >= 0 && p.marked ? ' hit' : '');
      });
      parts.forEach(function (p) {
        p.el.onclick = function () {
          if (Q.accept.indexOf(p.key) >= 0) {
            p.el.className = p.base + ' hit';
            say.className = 'azeq-say ok show';
            clear(say); txt(say, 'صح. ' + Q.why);
            i++;
            window.setTimeout(step, 1150);
          } else {
            miss++;
            say.className = 'azeq-say bad show';
            clear(say); txt(say, 'ده ' + (p.what || 'حاجة تانية') + '. ' + Q.hint + ' جرّبي تاني.');
          }
        };
      });
    }
    step();
  }

  /* ------------------------ المستوى ١: شكل المعادلة ------------------------ */
  function stageRead(host, S, rerender) {
    host.appendChild(h('div', 'azeq-card')).appendChild(h('p', null,
      'أي معادلة في الكتاب ليها نفس الشكل: حاجات داخلة، سهم، حاجات طالعة. المسي الأجزاء اللي تحت عشان تعرفي اسم كل جزء.'));

    var eq = EQ['mg-o2'];
    var parts = [];

    function part(el, key, what, base) {
      parts.push({ el: el, key: key, what: what, base: base, marked: true });
      return el;
    }

    var strip = h('div', 'azeq-parts');
    var b1 = part(h('div', 'azeq-part'), 'l0', 'متفاعل', 'azeq-part');
    b1.appendChild(coefNode(2));
    b1.appendChild(formulaNode('Mg', 's'));
    var b2 = part(h('div', 'azeq-part'), 'l1', 'متفاعل', 'azeq-part');
    b2.appendChild(formulaNode('O2', 'g'));
    var bArrow = part(h('div', 'azeq-part'), 'arrow', 'السهم', 'azeq-part');
    bArrow.style.flexDirection = 'column';
    bArrow.appendChild(h('i', 'azeq-cond', 'Δ'));
    bArrow.appendChild(h('span', 'azeq-arr', '⟶'));
    var b3 = part(h('div', 'azeq-part'), 'r0', 'ناتج', 'azeq-part');
    b3.appendChild(formulaNode('MgO', 's'));
    strip.appendChild(b1); strip.appendChild(h('span', 'azeq-op', '+')); strip.appendChild(b2);
    strip.appendChild(bArrow); strip.appendChild(b3);
    host.appendChild(strip);

    var zoom = h('div', 'azeq-card');
    zoom.appendChild(h('h4', null, 'قرّبي على أول مادة'));
    var zr = h('div', 'azeq-parts');
    var zc = part(h('div', 'azeq-part'), 'coef', 'المعامل', 'azeq-part');
    zc.textContent = '2';
    var zs = part(h('div', 'azeq-part'), 'sym', 'رمز العنصر', 'azeq-part');
    zs.textContent = 'Mg';
    var zst = part(h('div', 'azeq-part'), 'state', 'رمز الحالة', 'azeq-part');
    zst.textContent = '(s)';
    zr.appendChild(zc); zr.appendChild(zs); zr.appendChild(zst);
    zoom.appendChild(zr);
    host.appendChild(zoom);

    var qs = [
      { q: 'دوسي على المتفاعلات: الحاجات اللي بتدخل التفاعل وتتكسر روابطها.', accept: ['l0', 'l1'], page: 'ص٣، ص٤',
        why: 'المتفاعلات على شمال السهم. الكتاب بيبدأ بيها دايمًا، وهي المواد اللي روابطها بتتكسر.',
        hint: 'المتفاعلات قبل السهم، مش بعده.' },
      { q: 'دوسي على النواتج: المواد الجديدة اللي اتكوّنت.', accept: ['r0'], page: 'ص٣',
        why: 'النواتج بعد السهم. التفاعل بيكسر روابط في المتفاعلات ويكوّن روابط جديدة في النواتج.',
        hint: 'النواتج بعد السهم على اليمين.' },
      { q: 'دوسي على السهم: إشارة التفاعل.', accept: ['arrow'], page: 'ص٤–٥',
        why: 'السهم معناه «يتحول إلى». وفوقه شرط التفاعل: Δ يعني تسخين، وdil يعني حمض مخفف.',
        hint: 'السهم هو اللي في النص.' },
      { q: 'دوسي على المعامل: الرقم اللي قبل رمز المادة.', accept: ['coef'], page: 'ص٤',
        why: 'المعامل ٢ معناه ذرتين ماغنسيوم. المعامل بيظبّط الكمية، وده الحاجة الوحيدة المسموح نغيّرها عند الموازنة.',
        hint: 'المعامل رقم، مش حرف.' },
      { q: 'دوسي على رمز العنصر.', accept: ['sym'], page: 'ص٤',
        why: 'Mg رمز الماغنسيوم. الرمز ثابت وممنوع يتغيّر وقت الموازنة.',
        hint: 'الرمز حرفين: حرف كبير وحرف صغير.' },
      { q: 'دوسي على رمز الحالة.', accept: ['state'], page: 'ص٤',
        why: '(s) معناه المادة صلبة. الكتاب بيكتب الحالة بين قوسين بعد كل مادة في المعادلة.',
        hint: 'رمز الحالة بين قوسين.' }
    ];

    tapQuiz(host, parts, qs, function (st) {
      award(S, 'read', st);
      host.appendChild(winCard('بقيتي تعرفي تقرأي أي معادلة في الكتاب',
        'تعرفي تفصّلي المعادلة: متفاعلات، سهم وعليه شرط التفاعل، نواتج، ومعامل ورمز حالة لكل مادة.', 'ص٣–٥'));
      rerender();
    });
  }

  function award(S, id, st) {
    if ((S.stars[id] || 0) < st) S.stars[id] = st;
    save(S);
  }
  function winCard(title, body, page) {
    var w = h('div', 'azeq-win');
    w.appendChild(h('h5', null, title));
    w.appendChild(h('p', null, body));
    if (page) w.appendChild(h('div', 'azeq-src', 'المصدر: كتاب العلوم — الثالث الإعدادي — الترم الأول — ' + page));
    return w;
  }

  /* ------------------------- المستوى ٢: رموز الحالة ------------------------- */
  function stageStates(host, S, rerender) {
    host.appendChild(h('div', 'azeq-card')).appendChild(h('p', null,
      'الكتاب بيكتب حالة كل مادة بين قوسين جنب صيغتها. خمس رموز بس، ولو عرفتيها بتقرأي المعادلة زي ما هي مطبوعة.'));
    var grid = h('div', 'azeq-grid2');
    [['(s)', 'صلب'], ['(l)', 'سائل'], ['(g)', 'غاز'], ['(aq)', 'محلول مائي'], ['(v)', 'بخار ماء']].forEach(function (x) {
      var c = h('div', 'azeq-state');
      c.appendChild(h('span', 'sym', x[0]));
      c.appendChild(h('span', 'nm', x[1]));
      grid.appendChild(c);
    });
    host.appendChild(grid);
    var note = h('div', 'azeq-card');
    note.appendChild(h('h4', null, 'وعلامتين كمان فوق الناتج'));
    note.appendChild(h('p', null, '↑ بعد الغاز المتصاعد (زي O₂(g)↑ في ص٤)، و↓ بعد الراسب (زي Cu(s)↓ في ص٨).'));
    host.appendChild(note);

    var qs = [
      { q: 'شريط ماغنسيوم صلب Mg — يتكتب إزاي في المعادلة؟', page: 'ص٤',
        opts: [{ label: 'Mg(s)', ok: true, why: 'الماغنسيوم فلز صلب، فالكتاب بيكتب Mg(s).' },
          { label: 'Mg(l)', why: 'l للسائل، والماغنسيوم في التفاعل شريط صلب مش سائل.' },
          { label: 'Mg(g)', why: 'g للغاز، والماغنسيوم مش غاز.' },
          { label: 'Mg(aq)', why: 'aq للمحلول المائي، والماغنسيوم مش مذاب في الماء.' }] },
      { q: 'زئبق سائل Hg بعد انحلال أكسيد الزئبق الأحمر — يتكتب إزاي؟', page: 'ص٤',
        opts: [{ label: 'Hg(l)', ok: true, why: 'الكتاب بيكتب 2Hg(l): الزئبق سائل في درجة حرارة المعمل.' },
          { label: 'Hg(s)', why: 's للصلب، والزئبق سائل.' },
          { label: 'Hg(aq)', why: 'aq للمحلول، والزئبق هنا سائل نقي مش مذاب.' },
          { label: 'Hg(g)', why: 'g للغاز، والزئبق بيتجمع سائل.' }] },
      { q: 'غاز أكسجين O₂ — يتكتب إزاي؟', page: 'ص٤',
        opts: [{ label: 'O₂(g)', ok: true, why: 'الأكسجين غاز، وبعد الناتج بيتكتب O₂(g)↑.' },
          { label: 'O₂(s)', why: 's للصلب، والأكسجين غاز.' },
          { label: 'O₂(l)', why: 'l للسائل.' },
          { label: 'O₂(aq)', why: 'aq لو مذاب في الماء، لكن هنا غاز متصاعد.' }] },
      { q: 'حمض هيدروكلوريك مخفف في المحلول — يتكتب إزاي؟', page: 'ص٥',
        opts: [{ label: 'HCl(aq)', ok: true, why: 'الكتاب بيكتب 2HCl(aq)، وفوق السهم dil يعني مخفف.' },
          { label: 'HCl(s)', why: 's للصلب، والحمض هنا في محلول.' },
          { label: 'HCl(g)', why: 'g للغاز، والحمض في المحلول المائي.' },
          { label: 'HCl(l)', why: 'l للسائل النقي، والحمض المخفف محلول.' }] },
      { q: 'بخار الماء في احتراق الميثان — الكتاب بيكتبه إزاي؟', page: 'ص١٩',
        opts: [{ label: 'H₂O(v)', ok: true, why: 'الكتاب بيكتب 2H₂O(v): بخار ماء في احتراق الميثان.' },
          { label: 'H₂O(s)', why: 's للصلب، والبخار مش صلب.' },
          { label: 'H₂O(aq)', why: 'aq للمحلول، وهنا الناتج بخار.' },
          { label: 'H₂O(l)', why: 'l للسائل، والكتاب بيكتب البخار (v).' }] },
      { q: 'راسب كلوريد الفضة AgCl بعد خلط نترات الفضة وكلوريد الصوديوم — يتكتب إزاي؟', page: 'ص١١',
        opts: [{ label: 'AgCl(s)↓', ok: true, why: 'AgCl مش بيذوب في الماء فبيترسب، فالكتاب بيكتب AgCl(s)↓.' },
          { label: 'AgCl(aq)↓', why: 'aq معناه مذاب، والراسب مش مذاب.' },
          { label: 'AgCl(g)↑', why: 'ده راسب مش غاز، والعلامة ↓ مش ↑.' },
          { label: 'AgCl(l)', why: 'l للسائل، والراسب صلب.' }] }
    ];
    var quizHost = h('div');
    host.appendChild(quizHost);
    runQuiz(quizHost, qs, function (st) {
      award(S, 'states', st);
      host.appendChild(winCard('بقيتي تقرأي حالة أي مادة',
        'تعرفي تكتبي (s) و(l) و(g) و(aq) و(v)، وتعرفي إن ↑ للغاز و↓ للراسب، وتقرأي شرط التفاعل فوق السهم.', 'ص٤، ٥، ٨، ١١، ١٩'));
      rerender();
    });
  }

  /* --------------------------- محرك الموازنة --------------------------- */
  /* بيرجّع صندوق فيه المعادلة بمعاملات قابلة للتغيير + جدول عدّ الذرات */
  function makeBalancer(eq, opts) {
    opts = opts || {};
    var nL = eq.left.length, nR = eq.right.length, n = nL + nR;
    var coefs = [], i;
    for (i = 0; i < n; i++) coefs.push(1);

    var box = h('div');
    var strip = h('div', 'azeq-bal');
    var steps = [];

    function species(grp, list, side) {
      for (var j = 0; j < list.length; j++) {
        if (j) grp.appendChild(h('div', 'azeq-sp plus', '+'));
        var idx = side === 'left' ? j : nL + j;
        var sp = h('div', 'azeq-sp');
        var f = h('span', 'f');
        f.appendChild(formulaNode(list[j][0], opts.showState ? list[j][1] : null));
        sp.appendChild(f);
        var stp = h('div', 'azeq-step');
        var minus = h('button', null, '−');
        var val = h('span', 'v', '1');
        var plus = h('button', null, '+');
        minus.type = 'button'; plus.type = 'button';
        stp.appendChild(minus); stp.appendChild(val); stp.appendChild(plus);
        sp.appendChild(stp);
        grp.appendChild(sp);
        (function (idx, val, minus, plus) {
          minus.addEventListener('click', function () { set(idx, coefs[idx] - 1); });
          plus.addEventListener('click', function () { set(idx, coefs[idx] + 1); });
          steps.push({ idx: idx, val: val, minus: minus, plus: plus });
        })(idx, val, minus, plus);
      }
    }

    var gL = h('div', 'azeq-grp'), gR = h('div', 'azeq-grp');
    species(gL, eq.left, 'left');
    species(gR, eq.right, 'right');
    var ar = h('div', 'azeq-sp plus');
    ar.style.flexDirection = 'column';
    if (eq.arrow) ar.appendChild(h('i', 'azeq-cond', eq.arrow === 'dil' ? 'dil' : 'Δ'));
    ar.appendChild(h('span', 'azeq-arr', '⟶'));
    strip.appendChild(gL);
    strip.appendChild(ar);
    strip.appendChild(gR);
    if (eq.heat) strip.appendChild(h('div', 'azeq-sp plus azeq-heat', '+ حرارة'));
    box.appendChild(strip);

    /* جدول العدّ */
    var els = elementOrder(eq);
    var table = h('table', 'azeq-tally');
    var thead = h('tr');
    ['العنصر', 'الشمال (المتفاعلات)', 'اليمين (النواتج)', ''].forEach(function (t) { thead.appendChild(h('th', null, t)); });
    table.appendChild(thead);
    var rows = {};
    els.forEach(function (el) {
      var tr = h('tr');
      tr.appendChild(h('td', 'el', el));
      var l = h('td', 'num', '0'), r = h('td', 'num', '0'), mk = h('td', 'mk', '');
      tr.appendChild(l); tr.appendChild(r); tr.appendChild(mk);
      table.appendChild(tr);
      rows[el] = { tr: tr, l: l, r: r, mk: mk };
    });
    var tfoot = h('tr');
    tfoot.appendChild(h('td', 'el', 'المجموع'));
    var tl = h('td', 'num', '0'), tr2 = h('td', 'num', '0'), tm = h('td', 'mk', '');
    tfoot.appendChild(tl); tfoot.appendChild(tr2); tfoot.appendChild(tm);
    table.appendChild(tfoot);
    box.appendChild(table);

    function counts() {
      return { left: sideCounts(eq, 'left', coefs), right: sideCounts(eq, 'right', coefs.slice(nL)) };
    }
    function balanced() {
      var c = counts(), k;
      for (k in c.left) if (c.left.hasOwnProperty(k) && (c.left[k] || 0) !== (c.right[k] || 0)) return false;
      for (k in c.right) if (c.right.hasOwnProperty(k) && (c.right[k] || 0) !== (c.left[k] || 0)) return false;
      return true;
    }
    function set(idx, v) {
      if (v < 1) v = 1;
      if (v > 9) v = 9;
      if (coefs[idx] === v) return;
      coefs[idx] = v;
      update();
      if (opts.onChange) opts.onChange(coefs.slice(), balanced());
    }
    function update() {
      var c = counts(), i2;
      for (i2 = 0; i2 < steps.length; i2++) {
        var s = steps[i2];
        s.val.textContent = String(coefs[s.idx]);
        s.minus.disabled = coefs[s.idx] <= 1;
        s.plus.disabled = coefs[s.idx] >= 9;
      }
      els.forEach(function (el) {
        var lv = c.left[el] || 0, rv = c.right[el] || 0, row = rows[el];
        row.l.textContent = String(lv);
        row.r.textContent = String(rv);
        var same = lv === rv;
        row.tr.className = same ? 'eq' : 'neq';
        row.mk.textContent = same ? '✓' : '✗';
      });
      var sl = sideTotal(c.left), sr = sideTotal(c.right);
      tl.textContent = String(sl); tr2.textContent = String(sr);
      tm.textContent = sl === sr ? '✓' : '✗';
      tfoot.className = sl === sr ? 'eq' : 'neq';
    }
    update();
    return {
      node: box,
      coefs: function () { return coefs.slice(); },
      balanced: balanced,
      counts: counts,
      set: set
    };
  }

  /* --------------------- المستوى ٣: ليه لازم نوازن؟ --------------------- */
  function stageWhy(host, S, rerender) {
    host.appendChild(h('div', 'azeq-card')).appendChild(h('p', null,
      'الكتاب بيقول إن التفاعل هو كسر روابط في المتفاعلات وتكوين روابط جديدة في النواتج (ص٣)، وإن الذرات بتعيد ترتيب نفسها (ص١٢). يعني مفيش ذرة بتختفي ولا بتتخلق من العدم. جرّبي بنفسك.'));
    var eq = EQ['mg-o2'];
    var say = h('div', 'azeq-say show');
    var holder = h('div');
    host.appendChild(holder);
    host.appendChild(say);

    var B = makeBalancer(eq, {
      showState: false,
      onChange: function (coefs, ok) {
        if (ok) {
          say.className = 'azeq-say ok show';
          clear(say);
          txt(say, 'أهو كده. عدد ذرات الماغنسيوم والأكسجين زي بعض على الناحيتين بالظبط، بس الذرات اتوزّعت من جديد. ده معنى «المعادلة الموزونة».');
          if (!shown) { shown = true; setTimeout(ask, 900); }
        } else {
          var c = B.counts(), el = null, kk;
          for (kk in c.left) if (c.left.hasOwnProperty(kk) && (c.left[kk] || 0) !== (c.right[kk] || 0)) { el = kk; break; }
          if (!el) for (kk in c.right) if (c.right.hasOwnProperty(kk) && (c.right[kk] || 0) !== (c.left[kk] || 0)) { el = kk; break; }
          say.className = 'azeq-say bad show';
          clear(say);
          txt(say, 'لسه مش متساوي: ' + el + ' ' + (c.left[el] || 0) + ' على الشمال و' + (c.right[el] || 0) + ' على اليمين. غيّري المعاملات لحد ما الرقمين يتساووا.');
        }
      }
    });
    var shown = false;
    holder.appendChild(B.node);
    say.className = 'azeq-say show';
    clear(say);
    txt(say, 'المعادلة اللي تحت لسه فيها خلل: الأكسجين ٢ على الشمال و١ على اليمين. غيّري المعاملات لحد ما الذرات تتساوى على الناحيتين.');

    function ask() {
      var qHost = h('div');
      host.appendChild(qHost);
      runQuiz(qHost, [
        { q: 'المعادلة اللي تحت معمولة بمعاملات كلها ١: الأكسجين ٢ على الشمال و١ على اليمين. إيه الصح؟', page: 'ص٤',
          eqId: 'mg-o2', eqCoefs: [1, 1, 1], eqArrow: '',
          opts: [
            { label: 'أزوّد معامل MgO لـ٢', ok: true, why: 'كده الأكسجين ٢ = ٢، والماغنسيوم ٢ = ٢. ده اللي في الكتاب بالظبط.' },
            { label: 'أشيل ذرة أكسجين من الشمال', why: 'مينفعش نحذف ذرات. الذرات ما بتختفيش، التفاعل إعادة ترتيب ليها (ص١٢).' },
            { label: 'أغيّر صيغة الناتج لـ MgO₂', why: 'الصيغة نفسها ثابتة ومكتوبة في الكتاب. اللي بنغيّره هو المعامل اللي قبلها بس.' },
            { label: 'أكتب المعادلة وأنا مش واخدة بالي', why: 'ساعتها الأرقام هتكدب عليك. لازم عدد كل عنصر يتساوى على الناحيتين.' }
          ] },
        { q: 'ليه ممنوع أغيّر الصيغة نفسها (MgO) وقت الموازنة؟', page: 'ص٤، ص١٢',
          opts: [
            { label: 'لأن الصيغة بتوصف المادة الحقيقية، واللي بيتظبط هو عدد الجزيئات', ok: true, why: 'المعامل بيزوّد عدد الجزيئات، لكن MgO2 مادة تانية خالص مش اللي في الكتاب.' },
            { label: 'لأن الصيغة أسهل في الكتابة', why: 'المسألة مش كتابة. الصيغة بتعني مادة معيّنة، ولو غيّرتيها يبقى الناتج مادة تانية.' },
            { label: 'مفيش مشكلة أغيّرها لو الأرقام اتساوت', why: 'لو غيّرتي الصيغة، الأرقام هتتساوى على مادة غلط. الموازنة على الصيغة اللي في الكتاب.' }
          ] }
      ], function (st) {
        award(S, 'why', st);
        host.appendChild(winCard('بقيتي فاهمة ليه بنوازن',
          'الذرات ما بتختفيش ولا بتتخلق، فعدد كل عنصر لازم يتساوى على الناحيتين. اللي بنغيّره هو المعامل بس.', 'ص٤، ص١٢'));
        rerender();
      });
    }
  }

  /* ------------------------ المستوى ٤–٧: لعبة الموازنة ------------------------ */
  var STAGE_WIN = {
    l1: 'بقيتي توازني معادلة بسيطة بعنصرين، وتعرفي كمان إن فيه معادلات في الكتاب متوازنة أصلًا.',
    l2: 'بقيتي توازني معادلة فيها تلات مواد أو أكتر، وتعرفي تتعاملي مع عنصر متكرر في أكتر من مادة.',
    l3: 'بقيتي توازني معادلات فيها مركبات وأيونات ومحاليل، زي معادلات التعادل والترسيب.',
    l4: 'بقيتي توازني معادلات احتراق كاملة وغير كاملة، وتعرفي الفرق بينهم في المعادلة نفسها.'
  };

  function stageBal(host, S, stage, rerender) {
    if (!S.prog) S.prog = {};
    var idx = S.prog[stage.id] || 0;
    var list = stage.eqs;

    if (idx >= list.length) {
      var done = h('div', 'azeq-cert');
      done.appendChild(h('h4', null, 'خلصتي ' + stage.title));
      done.appendChild(h('p', null, STAGE_WIN[stage.id] || 'بقيتي توازني لوحدك.'));
      var st = 3, all = true, any2 = true, k;
      for (k = 0; k < list.length; k++) {
        var s3 = (S.eq && S.eq[list[k]]) || 1;
        if (s3 < 3) all = false;
        if (s3 < 2) any2 = false;
      }
      st = all ? 3 : (any2 ? 2 : 1);
      award(S, stage.id, st);
      done.appendChild(starsRow(S.stars[stage.id] || 1));
      var last = true;
      for (var j2 = 0; j2 < STAGES.length; j2++) if (STAGES[j2].id === stage.id && j2 < STAGES.length - 1) last = false;
      var nb = h('button', 'azeq-btn gold', last ? 'شوفي شهادتك' : 'كمّلي للمرحلة اللي بعدها');
      nb.type = 'button';
      nb.style.marginTop = '10px';
      nb.addEventListener('click', function () {
        var ni = -1;
        for (var j = 0; j < STAGES.length; j++) if (STAGES[j].id === stage.id) ni = j + 1;
        if (ni > 0 && ni < STAGES.length) { S.cur = STAGES[ni].id; save(S); }
        rerender();
      });
      done.appendChild(nb);
      host.appendChild(done);
      return;
    }

    var eqId = list[idx];
    var eq = EQ[eqId];
    var head = h('div', 'azeq-card');
    head.appendChild(h('h4', null, 'المعادلة ' + (idx + 1) + ' من ' + list.length + ' — ' + eq.type + ' — الكتاب ' + eq.page));
    head.appendChild(h('p', null, 'ظبّطي المعاملات (اللي قبل كل مادة) لحد ما عدد ذرات كل عنصر يتساوى على الناحيتين. الأرقام اللي في الجدول بتتحدّث معاكي لحظة بلحظة.'));
    host.appendChild(head);

    var say = h('div', 'azeq-say');
    var holder = h('div');
    var B;
    B = makeBalancer(eq, {
      showState: false,
      onChange: function (coefs, ok) {
        if (ok && !solved) {
          solved = true;
          good();
        }
      }
    });
    holder.appendChild(B.node);
    host.appendChild(holder);
    host.appendChild(say);

    var checks = 0, hints = 0, solved = false;
    var btns = h('div', 'azeq-btns');
    var check = h('button', 'azeq-btn', 'تحققي');
    var hint = h('button', 'azeq-btn ghost', 'مساعدة صغيرة');
    check.type = 'button'; hint.type = 'button';
    btns.appendChild(check); btns.appendChild(hint);
    host.appendChild(btns);

    function sayBad(t) {
      say.className = 'azeq-say bad show';
      clear(say); txt(say, t);
    }
    function sayOk(t) {
      say.className = 'azeq-say ok show';
      clear(say); txt(say, t);
    }

    hint.addEventListener('click', function () {
      if (solved) return;
      hints++;
      var c = B.counts(), el = null, kk;
      for (kk in c.left) if (c.left.hasOwnProperty(kk) && (c.left[kk] || 0) !== (c.right[kk] || 0)) { el = kk; break; }
      if (!el) { sayOk('كل حاجة متساوية! دوسي «تحققي».'); return; }
      sayBad('بصّي على ' + el + ': ' + (c.left[el] || 0) + ' على الشمال و' + (c.right[el] || 0) + ' على اليمين. ' +
        ((c.right[el] || 0) < (c.left[el] || 0) ? 'الناحية اللي فيها ' + (c.right[el] || 0) + ' محتاجة معامل أكبر.' : 'الناحية اللي فيها ' + (c.left[el] || 0) + ' محتاجة معامل أكبر.') +
        ' جرّبي تزوّدي معامل مادة فيها ' + el + ' من الناحية الناقصة.');
    });

    check.addEventListener('click', function () {
      if (solved) return;
      if (B.balanced()) { good(); return; }
      checks++;
      var c = B.counts(), bad = [], kk;
      for (kk in c.left) if (c.left.hasOwnProperty(kk) && (c.left[kk] || 0) !== (c.right[kk] || 0)) bad.push(kk);
      for (kk in c.right) if (c.right.hasOwnProperty(kk) && (c.right[kk] || 0) !== (c.left[kk] || 0) && bad.indexOf(kk) < 0) bad.push(kk);
      if (S.streak > 0) { S.streak = 0; save(S); }
      var line = bad.map(function (e) {
        return e + ': ' + (c.left[e] || 0) + ' على الشمال و' + (c.right[e] || 0) + ' على اليمين';
      }).join('، ');
      if (checks === 1) {
        sayBad('لسه مش متوازنة — ' + line + '. العدد لازم يتساوى على الناحيتين، جرّبي تزوّدي معامل من الناحية الأقل.');
      } else {
        sayBad('قربتي. ' + line + '. خليكي في عنصر واحد بس: ظبّطي ' + bad[0] + ' الأول، ولما يتساوى بصّي على اللي بعده. (ده اللي بيحصل مع أي معادلة في الكتاب.)');
      }
    });

    function good() {
      solved = true;
      check.disabled = true; hint.disabled = true;
      var stars = (checks === 0 && hints === 0) ? 3 : ((checks <= 1 && hints <= 1) ? 2 : 1);
      if (!S.eq) S.eq = {};
      if ((S.eq[eqId] || 0) < stars) S.eq[eqId] = stars;
      if (checks === 0 && hints === 0) {
        S.streak = (S.streak || 0) + 1;
        if (S.streak > (S.bestStreak || 0)) S.bestStreak = S.streak;
      }
      save(S);

      sayOk('صح! المعادلة اتوازنت. ' + (checks === 0 && hints === 0 ? 'من أول مرة كمان.' : 'وكل غلطة علّمتك حاجة.'));
      var w = h('div', 'azeq-win');
      var t = h('h5');
      t.appendChild(document.createTextNode('إيه اللي عملتيه — '));
      t.appendChild(starsRow(stars));
      w.appendChild(t);
      var c = B.counts(), kk, parts = [];
      for (kk in c.left) if (c.left.hasOwnProperty(kk)) parts.push(kk + ': ' + c.left[kk] + ' = ' + c.right[kk]);
      w.appendChild(h('p', null, 'بقى عدد الذرات زي بعض: ' + parts.join('، ') + '.'));
      var eqbox = h('div', 'eqbox');
      eqbox.appendChild(equationNode(eq));
      w.appendChild(eqbox);
      w.appendChild(h('p', null, eq.note + ' (' + eq.page + ')'));
      var nx = h('button', 'azeq-btn gold', 'المعادلة اللي بعدها');
      nx.type = 'button';
      nx.style.marginTop = '10px';
      nx.addEventListener('click', function () {
        S.prog[stage.id] = idx + 1;
        save(S);
        rerender();
      });
      w.appendChild(nx);
      host.appendChild(w);
      btns.style.display = 'none';
      hudRefresh();
    }
  }

  /* -------------------------------- الهيكل -------------------------------- */
  var hudRefresh = function () {};

  function build(root, S) {
    clear(root);
    var wrap = h('div', 'azeq');

    var hd = h('div', 'azeq-hd');
    hd.appendChild(h('span', 'azeq-tag', 'لعبة المعادلات'));
    hd.appendChild(h('span', 'azeq-ttl', 'المعادلة الكيميائية: اكتبيها ووازنيها'));
    wrap.appendChild(hd);
    wrap.appendChild(h('div', 'azeq-sb',
      'من كتاب العلوم «اكتشف وتعلم» — الثالث الإعدادي — الترم الأول 2026/2027، الوحدة الأولى. كل معادلة هنا موجودة في الكتاب بنفس معاملاتها، ومعاها رقم صفحتها.'));

    var hud = h('div', 'azeq-hud');
    wrap.appendChild(hud);
    var rail = h('div', 'azeq-rail');
    wrap.appendChild(rail);
    var cert = h('div');
    wrap.appendChild(cert);
    var body = h('div');
    wrap.appendChild(body);
    var src = h('div', 'azeq-src',
      'المصدر: كتاب العلوم — الصف الثالث الإعدادي — الفصل الدراسي الأول 2026/2027، الوحدة الأولى، الدرس الأول ص٣–١٩ (نسخة وزارة التربية والتعليم).');
    wrap.appendChild(src);

    function refreshHud() {
      clear(hud);
      var c1 = h('div', 'azeq-chip');
      c1.appendChild(document.createTextNode('النجوم '));
      c1.appendChild(h('b', null, String(totalStars(S))));
      c1.appendChild(document.createTextNode(' من 21'));
      hud.appendChild(c1);
      var c2 = h('div', 'azeq-chip');
      c2.appendChild(h('span', 'azeq-flame'));
      c2.appendChild(document.createTextNode(' متتالية '));
      c2.appendChild(h('b', null, String(S.streak || 0)));
      hud.appendChild(c2);
      var c3 = h('div', 'azeq-chip');
      c3.appendChild(document.createTextNode('أحسن متتالية '));
      c3.appendChild(h('b', null, String(S.bestStreak || 0)));
      hud.appendChild(c3);
    }
    hudRefresh = refreshHud;

    function refreshCert() {
      clear(cert);
      var all = true, i;
      for (i = 0; i < STAGES.length; i++) if (!(S.stars[STAGES[i].id] > 0)) all = false;
      if (!all) return;
      var box = h('div', 'azeq-cert');
      box.appendChild(h('h4', null, 'شهادة صغيرة: إنتي دلوقتي تعرفي'));
      var ul = h('ul');
      ['تقرأي أي معادلة في الكتاب: متفاعلات، سهم وعليه الشرط، ونواتج.',
        'تكتبي حالة كل مادة: (s) و(l) و(g) و(aq)، وتعرفي ↑ للغاز و↓ للراسب.',
        'تفهمي إن الذرات ما بتختفيش، واللي بيتغيّر هو ترتيبها.',
        'توازني معادلة لوحدك: تعدّي ذرات كل عنصر وتظبّطي المعاملات لحد ما يتساووا.',
        'توازني معادلات اتحاد وانحلال وإحلال واحتراق من كتابك.'
      ].forEach(function (t) { ul.appendChild(h('li', null, t)); });
      box.appendChild(ul);
      box.appendChild(h('p', null, 'مجموع نجومك: ' + totalStars(S) + ' من 21.'));
      cert.appendChild(box);
    }

    function refreshRail() {
      clear(rail);
      STAGES.forEach(function (st, i) {
        var b = h('button', 'azeq-st');
        b.type = 'button';
        var n = h('span', 'n', String(i + 1));
        var locked = !unlocked(S, i);
        if (locked) { b.className += ' lock'; n.textContent = '🔒'; }
        b.appendChild(n);
        b.appendChild(document.createTextNode(st.title));
        if (S.stars[st.id]) {
          b.className += ' done';
          b.appendChild(starsRow(S.stars[st.id]));
        }
        if (S.cur === st.id) b.className += ' on';
        b.addEventListener('click', function () {
          if (locked) return;
          S.cur = st.id;
          save(S);
          render();
        });
        rail.appendChild(b);
      });
    }

    function render() {
      refreshHud();
      refreshCert();
      refreshRail();
      clear(body);
      var st = null, si = -1, i;
      for (i = 0; i < STAGES.length; i++) if (STAGES[i].id === S.cur) { st = STAGES[i]; si = i; }
      if (!st || si < 0 || !unlocked(S, si)) { st = STAGES[0]; S.cur = st.id; }
      try {
        if (st.kind === 'read') stageRead(body, S, render);
        else if (st.kind === 'states') stageStates(body, S, render);
        else if (st.kind === 'why') stageWhy(body, S, render);
        else stageBal(body, S, st, render);
      } catch (e) {
        body.appendChild(h('div', 'azeq-card')).appendChild(h('p', null, 'حصلت مشكلة صغيرة في التحميل. اعملي تحديث للصفحة وكل حاجة هتشتغل.'));
      }
    }

    render();
    root.appendChild(wrap);
  }

  /* -------------------------------- التركيب -------------------------------- */
  function mount(root) {
    if (!root) return;
    if (!document.getElementById('azeq-css')) {
      var st = document.createElement('style');
      st.id = 'azeq-css';
      st.textContent = CSS;
      document.head.appendChild(st);
    }
    build(root, load());
  }

  NS.widgets[ID] = {
    id: ID,
    lesson: 'science:0:0',
    lessonTitle: 'أنواع التفاعلات الكيميائية',
    title: 'المعادلة الكيميائية: اكتبيها ووازنيها',
    mount: mount
  };
  NS.labs['lab-equations'] = NS.widgets[ID];

  if (!NS.mount) {
    NS.mount = function (el, id) {
      if (NS.widgets && NS.widgets[id]) return NS.widgets[id].mount(el);
      if (NS.labs && NS.labs[id]) return NS.labs[id].mount(el);
    };
  }

  var SEL = '[data-science-widget="' + ID + '"],[data-equations-widget],[data-science-lab="lab-equations"]';
  function auto() {
    var nodes = document.querySelectorAll(SEL);
    for (var i = 0; i < nodes.length; i++) {
      if (nodes[i].getAttribute('data-azeq-done')) continue;
      nodes[i].setAttribute('data-azeq-done', '1');
      mount(nodes[i]);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto);
  else auto();
})();
