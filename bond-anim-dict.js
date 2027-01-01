/* ==========================================================================
   bond-anim-dict.js  —  قاموس الكيمياء المرجعي (زر عائم + sheet منزلق)
   ⚠ القاموس ده مرجع للرجوع، مش منهج: بيظهر في أي شاشة، ومش بيدخل في عدّاد الحفظ.
   مستقل تمامًا: صفر مكتبات، صفر طلبات شبكة، ولا يلمس أي ملف محرك.
   ========================================================================== */
(function () {
  'use strict';

  var VERSION = '1.0.0';

  /* -------------------------------------------------------------- البيانات */

  /* [العدد الذري, الرمز, الاسم العربي, العمود, الصف, في المنهج؟] */
  var ELEMENTS = [[1,"H","هيدروجين",1,1,1],[2,"He","هيليوم",18,1,0],[3,"Li","ليثيوم",1,2,1],[4,"Be","بيريليوم",2,2,0],[5,"B","بورون",13,2,0],[6,"C","كربون",14,2,0],[7,"N","نيتروجين",15,2,0],[8,"O","أكسجين",16,2,0],[9,"F","فلور",17,2,0],[10,"Ne","نيون",18,2,0],[11,"Na","صوديوم",1,3,1],[12,"Mg","ماغنسيوم",2,3,1],[13,"Al","ألومنيوم",13,3,1],[14,"Si","سيليكون",14,3,0],[15,"P","فوسفور",15,3,0],[16,"S","كبريت",16,3,0],[17,"Cl","كلور",17,3,0],[18,"Ar","أرغون",18,3,0],[19,"K","بوتاسيوم",1,4,1],[20,"Ca","كالسيوم",2,4,1],[21,"Sc","سكانديوم",3,4,0],[22,"Ti","تيتانيوم",4,4,0],[23,"V","فاناديوم",5,4,0],[24,"Cr","كروم",6,4,0],[25,"Mn","منغنيز",7,4,0],[26,"Fe","حديد",8,4,1],[27,"Co","كوبالت",9,4,0],[28,"Ni","نيكل",10,4,0],[29,"Cu","نحاس",11,4,1],[30,"Zn","خارصين",12,4,1],[31,"Ga","غاليوم",13,4,0],[32,"Ge","جرمانيوم",14,4,0],[33,"As","زرنيخ",15,4,0],[34,"Se","سيلينيوم",16,4,0],[35,"Br","بروم",17,4,0],[36,"Kr","كريبتون",18,4,0],[37,"Rb","روبيديوم",1,5,0],[38,"Sr","سترونتيوم",2,5,0],[39,"Y","إتريوم",3,5,0],[40,"Zr","زركونيوم",4,5,0],[41,"Nb","نيوبيوم",5,5,0],[42,"Mo","موليبدنوم",6,5,0],[43,"Tc","تكنيشيوم",7,5,0],[44,"Ru","روثينيوم",8,5,0],[45,"Rh","روديوم",9,5,0],[46,"Pd","بالاديوم",10,5,0],[47,"Ag","فضة",11,5,1],[48,"Cd","كادميوم",12,5,0],[49,"In","إنديوم",13,5,0],[50,"Sn","قصدير",14,5,1],[51,"Sb","إثمد",15,5,0],[52,"Te","تيلوريوم",16,5,0],[53,"I","يود",17,5,0],[54,"Xe","زينون",18,5,0],[55,"Cs","سيزيوم",1,6,0],[56,"Ba","باريوم",2,6,1],[57,"La","لانثانوم",3,9,0],[58,"Ce","سيريوم",4,9,0],[59,"Pr","براسيوديميوم",5,9,0],[60,"Nd","نيوديميوم",6,9,0],[61,"Pm","بروميثيوم",7,9,0],[62,"Sm","ساماريوم",8,9,0],[63,"Eu","يوروبيوم",9,9,0],[64,"Gd","غادولينيوم",10,9,0],[65,"Tb","تيربيوم",11,9,0],[66,"Dy","ديسبروسيوم",12,9,0],[67,"Ho","هولميوم",13,9,0],[68,"Er","إربيوم",14,9,0],[69,"Tm","ثوليوم",15,9,0],[70,"Yb","إتيربيوم",16,9,0],[71,"Lu","لوتيتيوم",17,9,0],[72,"Hf","هافنيوم",4,6,0],[73,"Ta","تانتالوم",5,6,0],[74,"W","تنغستن",6,6,0],[75,"Re","رينيوم",7,6,0],[76,"Os","أوزميوم",8,6,0],[77,"Ir","إريديوم",9,6,0],[78,"Pt","بلاتين",10,6,1],[79,"Au","ذهب",11,6,1],[80,"Hg","زئبق",12,6,1],[81,"Tl","ثاليوم",13,6,0],[82,"Pb","رصاص",14,6,1],[83,"Bi","بزموت",15,6,0],[84,"Po","بولونيوم",16,6,0],[85,"At","أستاتين",17,6,0],[86,"Rn","رادون",18,6,0],[87,"Fr","فرانسيوم",1,7,0],[88,"Ra","راديوم",2,7,0],[89,"Ac","أكتينيوم",3,10,0],[90,"Th","ثوريوم",4,10,0],[91,"Pa","بروتكتينيوم",5,10,0],[92,"U","يورانيوم",6,10,0],[93,"Np","نبتونيوم",7,10,0],[94,"Pu","بلوتونيوم",8,10,0],[95,"Am","أمريكيوم",9,10,0],[96,"Cm","كوريوم",10,10,0],[97,"Bk","بركليوم",11,10,0],[98,"Cf","كاليفورنيوم",12,10,0],[99,"Es","أينشتاينيوم",13,10,0],[100,"Fm","فرميوم",14,10,0],[101,"Md","مندليفيوم",15,10,0],[102,"No","نوبليوم",16,10,0],[103,"Lr","لورنسيوم",17,10,0],[104,"Rf","رذرفورديوم",4,7,0],[105,"Db","دوبنيوم",5,7,0],[106,"Sg","سيبورجيوم",6,7,0],[107,"Bh","بوريوم",7,7,0],[108,"Hs","هاسيوم",8,7,0],[109,"Mt","مايتنريوم",9,7,0],[110,"Ds","دارمشتاتيوم",10,7,0],[111,"Rg","رونتجينيوم",11,7,0],[112,"Cn","كوبرنيسيوم",12,7,0],[113,"Nh","نيهونيوم",13,7,0],[114,"Fl","فليروفيوم",14,7,0],[115,"Mc","موسكوفيوم",15,7,0],[116,"Lv","ليفرموريوم",16,7,0],[117,"Ts","تينيسين",17,7,0],[118,"Og","أوغانيسون",18,7,0]];

  /* معادلات الوحدة الأولى زي ما هي في الكتاب. h = سهم عليه Δ */
  var EQS = [
    { p: 3,  t: 'اتحاد مباشر',        l: '2Mg(s) + O₂(g)',            r: '2MgO(s)',                        h: 1 },
    { p: 3,  t: 'اتحاد مباشر',        l: '3Fe(s) + 2O₂(g)',           r: 'Fe₃O₄(s)',                       h: 1 },
    { p: 3,  t: 'اتحاد مباشر',        l: '2Cu(s) + O₂(g)',            r: '2CuO(s)',                        h: 1 },
    { p: 4,  t: 'تحلل حراري',         l: '2HgO(s)',                   r: '2Hg(l) + O₂(g)',                 h: 1 },
    { p: 4,  t: 'تحلل حراري',         l: 'CaCO₃(s)',                  r: 'CaO(s) + CO₂(g)',                h: 1 },
    { p: 5,  t: 'إحلال بسيط',         l: 'Mg(s) + 2HCl(aq)',          r: 'MgCl₂(aq) + H₂(g)' },
    { p: 7,  t: 'إحلال بسيط',         l: '2Na(s) + 2H₂O(l)',          r: '2NaOH(aq) + H₂(g) + heat' },
    { p: 8,  t: 'إحلال بسيط',         l: 'Zn(s) + CuSO₄(aq)',         r: 'ZnSO₄(aq) + Cu(s)' },
    { p: 10, t: 'تعادل',              l: 'HCl(aq) + NaOH(aq)',        r: 'NaCl(aq) + H₂O(l)' },
    { p: 10, t: 'تعادل',              l: 'Na₂CO₃(s) + 2HCl(aq)',      r: '2NaCl(aq) + H₂O(l) + CO₂(g)' },
    { p: 11, t: 'ترسيب (إحلال مزدوج)', l: 'AgNO₃(aq) + NaCl(aq)',     r: 'NaNO₃(aq) + AgCl(s)' },
    { p: 12, t: 'أكسدة واختزال',      l: 'Zn(s) + Cu²⁺(aq)',          r: 'Zn²⁺(aq) + Cu(s)' },
    { p: 12, t: 'نصف تفاعل — أكسدة',  l: 'Zn(s)',                     r: 'Zn²⁺ + 2e⁻' },
    { p: 13, t: 'نصف تفاعل — اختزال', l: 'Cu²⁺ + 2e⁻',                r: 'Cu(s)' },
    { p: 13, t: 'اتحاد مباشر',        l: 'Mg(s) + Br₂(l)',            r: 'MgBr₂(s)' },
    { p: 14, t: 'إحلال بسيط',         l: '2Na(s) + 2H₂O(l)',          r: '2NaOH(aq) + H₂(g)' },
    { p: 14, t: 'تعادل',              l: 'NaOH(aq) + HCl(aq)',        r: 'NaCl(aq) + H₂O(l)' },
    { p: 14, t: 'إحلال بسيط',         l: 'Mg(s) + 2HCl(aq)',          r: 'MgCl₂(aq) + H₂(g)' },
    { p: 17, t: 'احتراق تام',         l: 'C(s) + O₂(g)',              r: 'CO₂(g)',                         h: 1 },
    { p: 17, t: 'احتراق',             l: '2Mg(s) + O₂(g)',            r: '2MgO(s)',                        h: 1, n: 'نفس معادلة ص٣' },
    { p: 19, t: 'احتراق تام',         l: 'CH₄(g) + 2O₂(g)',           r: 'CO₂(g) + 2H₂O(v) + heat',        h: 1 },
    { p: 19, t: 'احتراق غير تام',     l: '2CH₄(g) + 3O₂(g)',          r: '2CO(g) + 4H₂O(v) + heat',        h: 1 },
    { p: 19, t: 'احتراق غير تام',     l: 'CH₄(g) + O₂(g)',            r: 'C(s) + 2H₂O(v) + heat',          h: 1 }
  ];

  /* خطوات الموازنة — إضافة توضيحية مش نص كتاب */
  var STEPS = [
    'اكتب المعادلة بالرموز الصح، وحدّد النواتج.',
    'عُدّ ذرات كل عنصر على الشمال وعلى اليمين، واحد واحد.',
    'ابدأ بالعنصر اللي ظاهر مرة واحدة بس في كل ناحية.',
    'سيب الهيدروجين والأكسجين لآخر حاجة.',
    'حط المعامل قدام الصيغة كلها (مش جوّاها) وابدأ بـ٢، بعدين ٣، ٤…',
    'عيد العدّ من الأول لحد ما كل عنصر يتساوى في الناحيتين.'
  ];

  var PRACTICE = [
    { id: 'p1', p: 3, l: ['Mg', 'O₂'], r: ['MgO'], sol: [2, 1, 2],
      hint: 'الماغنسيوم ظاهر مرة واحدة في كل ناحية، ابدأ بيه.' },
    { id: 'p2', p: 3, l: ['Fe', 'O₂'], r: ['Fe₃O₄'], sol: [3, 2, 1],
      hint: 'الأكسجين في اليمين ٤ ذرات، فمحتاج 2O₂ على الشمال.' },
    { id: 'p3', p: 19, l: ['CH₄', 'O₂'], r: ['CO₂', 'H₂O'], sol: [1, 2, 1, 2],
      hint: 'ابدأ بالكربون (واحد في كل ناحية)، بعدين الهيدروجين ٤، وبعدين الأكسجين.' }
  ];

  /* ---------------------------------------------------------------- أدوات */

  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function reducedMotion() {
    try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; }
    catch (e) { return false; }
  }
  var SUB = { '₀': 0, '₁': 1, '₂': 2, '₃': 3, '₄': 4, '₅': 5, '₆': 6, '₇': 7, '₈': 8, '₉': 9 };
  function parseFormula(f) {
    var out = {}, i = 0;
    while (i < f.length) {
      var c = f.charAt(i);
      if (c >= 'A' && c <= 'Z') {
        var sym = c; i++;
        while (i < f.length && f.charAt(i) >= 'a' && f.charAt(i) <= 'z') { sym += f.charAt(i); i++; }
        var num = '';
        while (i < f.length && ((f.charAt(i) >= '0' && f.charAt(i) <= '9') || SUB[f.charAt(i)] !== undefined)) {
          num += (SUB[f.charAt(i)] !== undefined) ? String(SUB[f.charAt(i)]) : f.charAt(i);
          i++;
        }
        out[sym] = (out[sym] || 0) + (num ? parseInt(num, 10) : 1);
      } else { i++; }
    }
    return out;
  }
  function elName(sym) {
    for (var i = 0; i < ELEMENTS.length; i++) { if (ELEMENTS[i][1] === sym) return ELEMENTS[i][2]; }
    return sym;
  }
  function withIso(text) {
    return esc(text)
      .replace(/([0-9]*[A-Za-z][A-Za-z0-9₀-₉]*)/g,
        '<span class="an-bond-dict-iso">$1</span>')
      .replace(/([٠-٩]+(?:\s*[+\-−=×÷]\s*[٠-٩]+)+)/g, function (m) {
        // الأرقام الهندية بتتحسب RTL لوحدها، فبنحط علامة LRM حوالين كل معامل
        // عشان التعبير الحسابي يتقرا من الشمال لليمين زي الكتاب.
        return '<span class="an-bond-dict-iso">' +
          m.replace(/([+\-−=×÷])/g, '\u200E$1\u200E') + '</span>';
      });
  }
  function definite(name) {
    if (!name) return '';
    return name.indexOf('ال') === 0 ? name : 'ال' + name;
  }

  /* ---------------------------------------------------------------- CSS */

  var STYLE_ID = 'an-bond-dict-css';
  var CSS = [
    '.an-bond-dict{',
    '  --dEm:var(--em,#0c3a2d);--dEm2:var(--em2,#15523f);--dEm3:var(--em3,#1d6b52);',
    '  --dGold:var(--gold,#c8a53c);--dGold2:var(--gold2,#efdca6);--dCream:var(--cream,#f7f4ec);',
    '  --dPaper:var(--paper,#fff);--dInk:var(--ink,#12211b);--dMuted:var(--muted,#6c7c74);',
    '  --dLine:var(--line,#e6e1d3);--dOk:var(--ok,#2f7d5d);--dBad:var(--bad,#b4452f);',
    '  font-family:"Segoe UI",Tahoma,"Cairo","Noto Naskh Arabic",sans-serif;direction:rtl;',
    '  position:fixed;inset:0;z-index:2147483000;visibility:hidden;opacity:0;',
    '  transition:opacity .22s ease,visibility .22s ease;-webkit-tap-highlight-color:transparent;',
    '}',
    '.an-bond-dict[data-open="1"]{visibility:visible;opacity:1;}',
    '.an-bond-dict-bd{position:absolute;inset:0;background:rgba(6,22,17,.46);}',
    '.an-bond-dict-p{position:absolute;left:0;right:0;bottom:0;max-height:88vh;background:var(--dPaper);',
    '  border-radius:22px 22px 0 0;display:flex;flex-direction:column;overflow:hidden;',
    '  box-shadow:0 -12px 40px rgba(0,0,0,.22);transform:translateY(101%);transition:transform .26s cubic-bezier(.2,.8,.25,1);}',
    '.an-bond-dict[data-open="1"] .an-bond-dict-p{transform:translateY(0);}',
    '.an-bond-dict[data-rm="1"],.an-bond-dict[data-rm="1"] .an-bond-dict-p{transition:none;}',
    '.an-bond-dict-hd{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:12px 14px 8px;}',
    '.an-bond-dict-hd h3{margin:0;font-size:16px;color:var(--dEm);font-weight:800;}',
    '.an-bond-dict-hd .an-bond-dict-tag{font-size:10px;color:var(--dMuted);font-weight:600;',
    '  border:1px solid var(--dLine);border-radius:99px;padding:3px 8px;}',
    '.an-bond-dict-x{border:0;background:var(--dCream);color:var(--dEm);width:34px;height:34px;border-radius:50%;',
    '  font-size:18px;line-height:1;cursor:pointer;font-family:inherit;flex:0 0 auto;}',
    '.an-bond-dict-sr{margin:0 14px 10px;position:relative;}',
    '.an-bond-dict-sr input{width:100%;border:1.5px solid var(--dLine);background:var(--dCream);border-radius:14px;',
    '  padding:11px 38px 11px 12px;font-family:inherit;font-size:15px;color:var(--dInk);outline:none;}',
    '.an-bond-dict-sr input:focus{border-color:var(--dEm3);background:#fff;}',
    '.an-bond-dict-sr .an-bond-dict-ic{position:absolute;top:11px;right:12px;color:var(--dMuted);font-size:15px;pointer-events:none;}',
    '.an-bond-dict-tabs{display:flex;gap:6px;padding:0 14px 10px;overflow-x:auto;flex:0 0 auto;}',
    '.an-bond-dict-tabs button{border:1px solid var(--dLine);background:#fff;color:var(--dEm2);border-radius:99px;',
    '  padding:8px 12px;font-family:inherit;font-size:13px;font-weight:700;white-space:nowrap;cursor:pointer;}',
    '.an-bond-dict-tabs button[data-on="1"]{background:var(--dEm);color:#fff;border-color:var(--dEm);}',
    '.an-bond-dict-body{overflow-y:auto;-webkit-overflow-scrolling:touch;padding:0 14px 26px;flex:1 1 auto;min-height:0;}',
    '.an-bond-dict-note{font-size:12px;color:var(--dMuted);line-height:1.6;margin:0 0 10px;}',
    '.an-bond-dict-pt{overflow-x:auto;overflow-y:hidden;padding:2px 0 8px;-webkit-overflow-scrolling:touch;direction:ltr;}',
    '.an-bond-dict-grid{display:grid;grid-template-columns:repeat(18,40px);gap:2px;width:756px;direction:ltr;}',
    '.an-bond-dict-cell{border:1px solid var(--dLine);border-radius:6px;background:var(--dCream);height:44px;',
    '  display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer;position:relative;',
    '  padding-top:2px;overflow:hidden;}',
    '.an-bond-dict-cell b{font-size:12px;font-weight:800;color:var(--dEm);line-height:1;letter-spacing:.2px;}',
    '.an-bond-dict-cell i{font-style:normal;font-size:8px;color:var(--dMuted);line-height:1;margin-top:2px;}',
    '.an-bond-dict-cell[data-book="1"]{background:#fbf6e6;border-color:var(--dGold2);}',
    '.an-bond-dict-cell[data-book="1"]::after{content:"";position:absolute;bottom:0;left:0;right:0;height:3px;background:var(--dGold);}',
    '.an-bond-dict-cell[data-sel="1"]{background:var(--dEm);border-color:var(--dEm);}',
    '.an-bond-dict-cell[data-sel="1"] b{color:#fff;}',
    '.an-bond-dict-cell[data-sel="1"] i{color:var(--dGold2);}',
    '.an-bond-dict-cell[data-hit="0"]{opacity:.28;}',
    '.an-bond-dict-spacer{height:8px;grid-column:1 / span 18;}',
    '.an-bond-dict-detail{margin-top:10px;border:1px solid var(--dLine);border-radius:16px;padding:12px;background:var(--dCream);}',
    '.an-bond-dict-detail .an-bond-dict-big{direction:ltr;unicode-bidi:isolate;font-size:26px;font-weight:800;color:var(--dEm);}',
    '.an-bond-dict-detail .an-bond-dict-nm{font-size:16px;font-weight:700;color:var(--dInk);margin:2px 0 4px;}',
    '.an-bond-dict-detail .an-bond-dict-mt{font-size:12px;color:var(--dMuted);}',
    '.an-bond-dict-inbook{display:inline-block;font-size:11px;font-weight:700;color:var(--dEm);background:var(--dGold2);',
    '  border-radius:99px;padding:2px 8px;margin-top:6px;}',
    '.an-bond-dict-row{display:flex;align-items:center;gap:10px;padding:9px 2px;border-bottom:1px solid var(--dLine);}',
    '.an-bond-dict-row .an-bond-dict-s{direction:ltr;unicode-bidi:isolate;font-weight:800;font-size:15px;color:var(--dEm);',
    '  min-width:46px;text-align:left;}',
    '.an-bond-dict-row .an-bond-dict-n{flex:1 1 auto;font-size:14px;color:var(--dInk);}',
    '.an-bond-dict-row .an-bond-dict-z{direction:ltr;unicode-bidi:isolate;font-size:12px;color:var(--dMuted);min-width:26px;text-align:right;}',
    '.an-bond-dict-row[data-book="1"] .an-bond-dict-n{font-weight:700;}',
    '.an-bond-dict-eq{border:1px solid var(--dLine);border-radius:16px;padding:11px 12px;margin-bottom:10px;background:#fff;}',
    '.an-bond-dict-eq .an-bond-dict-chip{display:inline-block;font-size:11px;font-weight:700;color:var(--dEm2);',
    '  background:var(--dCream);border:1px solid var(--dLine);border-radius:99px;padding:2px 8px;margin-left:6px;}',
    '.an-bond-dict-eq .an-bond-dict-pg{font-size:11px;color:var(--dMuted);}',
    '.an-bond-dict-eq .an-bond-dict-f{direction:ltr;unicode-bidi:isolate;display:flex;align-items:center;flex-wrap:wrap;',
    '  gap:6px;margin-top:8px;font-size:15px;font-weight:700;color:var(--dInk);}',
    '.an-bond-dict-eq .an-bond-dict-f .an-bond-dict-ar{position:relative;display:inline-block;padding:0 6px;color:var(--dEm);}',
    '.an-bond-dict-eq .an-bond-dict-f .an-bond-dict-ar em{position:absolute;top:-11px;left:50%;transform:translateX(-50%);',
    '  font-style:normal;font-size:10px;color:var(--dGold);}',
    '.an-bond-dict-eq .an-bond-dict-n2{font-size:11px;color:var(--dMuted);margin-top:6px;}',
    '.an-bond-dict-steps{counter-reset:s;margin:0 0 14px;padding:0;list-style:none;}',
    '.an-bond-dict-steps li{counter-increment:s;position:relative;padding:8px 34px 8px 0;font-size:14px;line-height:1.65;color:var(--dInk);}',
    '.an-bond-dict-steps li::before{content:counter(s);position:absolute;right:0;top:8px;width:24px;height:24px;',
    '  border-radius:50%;background:var(--dEm);color:#fff;font-size:12px;font-weight:800;display:flex;',
    '  align-items:center;justify-content:center;}',
    '.an-bond-dict-ex{border:1px solid var(--dLine);border-radius:16px;padding:10px 12px;margin-bottom:10px;background:var(--dCream);}',
    '.an-bond-dict-ex .an-bond-dict-f{direction:ltr;unicode-bidi:isolate;text-align:center;font-size:15px;font-weight:800;color:var(--dEm);}',
    '.an-bond-dict-ex .an-bond-dict-why{font-size:12px;color:var(--dMuted);margin-top:6px;line-height:1.6;}',
    '.an-bond-dict-pr{border:1px solid var(--dLine);border-radius:16px;padding:12px;margin-bottom:12px;background:#fff;}',
    '.an-bond-dict-pr .an-bond-dict-f{direction:ltr;unicode-bidi:isolate;display:flex;align-items:center;',
    '  justify-content:center;flex-wrap:wrap;gap:6px;font-size:15px;font-weight:700;}',
    '.an-bond-dict-sp{display:inline-flex;flex-direction:column;align-items:center;gap:3px;}',
    '.an-bond-dict-co{display:inline-flex;align-items:center;gap:0;border:1px solid var(--dLine);border-radius:9px;overflow:hidden;}',
    '.an-bond-dict-co button{border:0;background:var(--dCream);color:var(--dEm);width:22px;height:22px;font-size:14px;',
    '  line-height:1;cursor:pointer;font-family:inherit;padding:0;}',
    '.an-bond-dict-co span{min-width:20px;text-align:center;font-size:13px;font-weight:800;color:var(--dEm);}',
    '.an-bond-dict-check{display:flex;gap:8px;align-items:center;justify-content:center;margin-top:12px;}',
    '.an-bond-dict-check button{border:0;border-radius:12px;padding:10px 18px;background:var(--dEm);color:#fff;',
    '  font-family:inherit;font-size:14px;font-weight:700;cursor:pointer;}',
    '.an-bond-dict-tbl{width:100%;border-collapse:collapse;margin-top:10px;font-size:12px;}',
    '.an-bond-dict-tbl th,.an-bond-dict-tbl td{border-bottom:1px solid var(--dLine);padding:5px 4px;text-align:center;}',
    '.an-bond-dict-tbl th{color:var(--dMuted);font-weight:700;font-size:11px;}',
    '.an-bond-dict-tbl td.eq{color:var(--dOk);font-weight:800;}',
    '.an-bond-dict-tbl td.ne{color:var(--dBad);font-weight:800;}',
    '.an-bond-dict-fb{margin-top:8px;font-size:13px;text-align:center;line-height:1.6;}',
    '.an-bond-dict-fb .ok{color:var(--dOk);font-weight:800;}',
    '.an-bond-dict-fb .bad{color:var(--dBad);font-weight:800;}',
    '.an-bond-dict-fab{position:fixed;left:var(--an-bond-dict-fab-left,10px);bottom:var(--an-bond-dict-fab-bottom,88px);z-index:2147482000;height:38px;padding:0 15px;border-radius:19px;',
    '  border:1px solid rgba(0,0,0,.08);background:var(--em,#0c3a2d);color:var(--gold2,#efdca6);font-family:"Segoe UI",Tahoma,"Cairo",sans-serif;',
    '  font-size:12.5px;font-weight:800;line-height:1;letter-spacing:.2px;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,.26);',
    '  display:inline-flex;align-items:center;justify-content:center;white-space:nowrap;-webkit-tap-highlight-color:transparent;}',
    '.an-bond-dict-fab.is-compact{width:44px;height:44px;padding:0;border-radius:50%;font-size:0;}',
    '.an-bond-dict-fab.is-compact::before{content:"\\2697";font-size:20px;line-height:1;}',
    '.an-bond-dict-fab:active{transform:scale(.95);}',
    '.an-bond-dict-empty{font-size:13px;color:var(--dMuted);text-align:center;padding:18px 0;}',
    '.an-bond-dict-iso{direction:ltr;unicode-bidi:isolate;}',
    '@media (prefers-reduced-motion:reduce){.an-bond-dict,.an-bond-dict-p{transition:none !important;}}'
  ].join('\n');

  function ensureCSS() {
    if (document.getElementById(STYLE_ID)) return;
    var s = document.createElement('style');
    s.id = STYLE_ID;
    s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }

  /* -------------------------------------------------------------- العنصر */

  var root = null, bodyEl = null, inputEl = null, tabsEl = null, detailEl = null;
  var tab = 'table';
  var sel = null;
  var practiceState = {};
  var lastFocus = null;

  function stop(e) { e.stopPropagation(); }

  function build() {
    ensureCSS();
    root = document.createElement('div');
    root.className = 'an-bond-dict';
    root.setAttribute('dir', 'rtl');
    root.setAttribute('data-open', '0');
    root.setAttribute('data-rm', reducedMotion() ? '1' : '0');
    root.innerHTML =
      '<div class="an-bond-dict-bd"></div>' +
      '<div class="an-bond-dict-p" role="dialog" aria-modal="true" aria-label="قاموس الكيمياء">' +
        '<div class="an-bond-dict-hd">' +
          '<h3>قاموس الكيمياء</h3>' +
          '<span class="an-bond-dict-tag">مرجع — برّه المنهج</span>' +
          '<button type="button" class="an-bond-dict-x" aria-label="إغلاق">×</button>' +
        '</div>' +
        '<div class="an-bond-dict-sr">' +
          '<span class="an-bond-dict-ic">⌕</span>' +
          '<input type="text" inputmode="search" autocomplete="off" placeholder="دوّر بالاسم أو الرمز… مثال: Na أو صوديوم" />' +
        '</div>' +
        '<div class="an-bond-dict-tabs"></div>' +
        '<div class="an-bond-dict-body"></div>' +
      '</div>';
    document.body.appendChild(root);

    bodyEl = root.querySelector('.an-bond-dict-body');
    inputEl = root.querySelector('.an-bond-dict-sr input');
    tabsEl = root.querySelector('.an-bond-dict-tabs');

    tabsEl.innerHTML = [
      ['table', 'الجدول الدوري'],
      ['index', 'فهرس الرموز'],
      ['eqs', 'المعادلات'],
      ['bal', 'إزاي توازن']
    ].map(function (t) {
      return '<button type="button" data-tab="' + t[0] + '">' + t[1] + '</button>';
    }).join('');

    tabsEl.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-tab]') : null;
      if (!b) return;
      tab = b.getAttribute('data-tab');
      render();
    });

    root.querySelector('.an-bond-dict-x').addEventListener('click', close);
    root.querySelector('.an-bond-dict-bd').addEventListener('click', close);

    inputEl.addEventListener('input', function () { render(); });

    ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'touchmove', 'click', 'wheel', 'keydown']
      .forEach(function (ev) { root.addEventListener(ev, stop); });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && root.getAttribute('data-open') === '1') close();
    });

    try {
      var mq = window.matchMedia('(prefers-reduced-motion: reduce)');
      var onMq = function () { root.setAttribute('data-rm', mq.matches ? '1' : '0'); };
      if (mq.addEventListener) mq.addEventListener('change', onMq);
      else if (mq.addListener) mq.addListener(onMq);
    } catch (e) {}
  }

  function buildFab() {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'an-bond-dict-fab';
    b.setAttribute('aria-label', 'افتح قاموس الكيمياء');
    b.innerHTML = 'الجدول الدوري';
    b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); open(); });
    document.body.appendChild(b);
    placeFab(b);
    /* الشاشة بتتغيّر من غير إعادة تحميل، فالمكان بيتحسب تاني بعد أي رسم.
       الشرط: مفيش أي عنصر تفاعلي تحت الزر. لو الـpill مش لاقي مكان، بيتحول دايرة 44×44. */
    var t = null;
    var reflow = function () {
      if (root && root.getAttribute('data-open') === '1') return;
      clearTimeout(t);
      t = setTimeout(function () { placeFab(b); }, 80);
    };
    window.addEventListener('resize', reflow);
    if (typeof MutationObserver === 'function') {
      new MutationObserver(reflow).observe(document.body, { childList: true, subtree: true });
    }
    return b;
  }

  /* يختار أقل مكان على الشمال مفيش تحته أي عنصر تفاعلي */
  function placeFab(b) {
    try {
      var W = window.innerWidth, H = window.innerHeight;
      var els = [].slice.call(document.querySelectorAll('button,a,[role=button],input,select,textarea,label,[onclick]'))
        .filter(function (el) { return el !== b && !b.contains(el) && !el.closest('.an-bond-dict'); });
      var rects = els.map(function (el) { return el.getBoundingClientRect(); });
      var free = function (x, y, w, h) {
        for (var i = 0; i < rects.length; i++) {
          var r = rects[i];
          if (!r.width || !r.height) continue;
          if (!(r.right <= x || r.left >= x + w || r.bottom <= y || r.top >= y + h)) return false;
        }
        return true;
      };
      var tryFit = function (compact) {
        b.classList.toggle('is-compact', compact);
        var w = compact ? 44 : Math.ceil(b.offsetWidth || 111);
        var h = compact ? 44 : Math.ceil(b.offsetHeight || 38);
        for (var y = H - 44 - h; y >= Math.round(H * 0.30); y -= 4) {
          for (var x = 10; x <= W - w - 10; x += 6) {
            if (free(x, y, w, h)) {
              b.style.left = x + 'px';
              b.style.bottom = (H - y - h) + 'px';
              return true;
            }
          }
        }
        return false;
      };
      if (!tryFit(false) && !tryFit(true)) {
        b.classList.remove('is-compact');
        b.style.left = '10px';
        b.style.bottom = '88px';
      }
    } catch (e) {}
  }

  /* ---------------------------------------------------------------- عرض */

  function render() {
    var q = (inputEl.value || '').trim().toLowerCase();
    var btns = tabsEl.querySelectorAll('[data-tab]');
    for (var i = 0; i < btns.length; i++) {
      btns[i].setAttribute('data-on', btns[i].getAttribute('data-tab') === tab ? '1' : '0');
    }
    if (tab === 'table') renderTable(q);
    else if (tab === 'index') renderIndex(q);
    else if (tab === 'eqs') renderEqs(q);
    else renderBalance();
  }

  function matchEl(e, q) {
    if (!q) return true;
    var name = e[2], sym = e[1];
    return sym.toLowerCase().indexOf(q) === 0 || name.indexOf(q) === 0 ||
      name.indexOf(q) > -1 || ('ال' + name).indexOf(q) > -1 || String(e[0]) === q;
  }

  function renderTable(q) {
    var prevSc = bodyEl.querySelector('.an-bond-dict-pt');
    prevSc = prevSc ? prevSc.scrollLeft : 0;
    var cells = ELEMENTS.map(function (e) {
      var hit = matchEl(e, q) ? '1' : '0';
      var isSel = sel === e[0] ? '1' : '0';
      return '<div class="an-bond-dict-cell" data-z="' + e[0] + '" data-book="' + e[5] + '" data-hit="' + hit +
        '" data-sel="' + isSel + '" style="grid-column:' + e[3] + ';grid-row:' + e[4] + '">' +
        '<b>' + esc(e[1]) + '</b><i>' + e[0] + '</i></div>';
    }).join('');

    var html =
      '<p class="an-bond-dict-note">اضغط أي عنصر تشوف اسمه وعدده الذري. الشريط الدهبي = عنصر في منهجها.</p>' +
      '<div class="an-bond-dict-pt"><div class="an-bond-dict-grid">' + cells +
        '<div class="an-bond-dict-spacer" style="grid-row:8;grid-column:1 / span 18"></div></div></div>' +
      '<div class="an-bond-dict-detail-holder"></div>';

    bodyEl.innerHTML = html;
    var scEl = bodyEl.querySelector('.an-bond-dict-pt');
    if (scEl) scEl.scrollLeft = prevSc;

    bodyEl.querySelectorAll('.an-bond-dict-cell').forEach(function (c) {
      c.addEventListener('click', function () {
        sel = +c.getAttribute('data-z');
        var keep = scEl ? scEl.scrollLeft : 0;
        render();
        var sc2 = bodyEl.querySelector('.an-bond-dict-pt');
        if (sc2) sc2.scrollLeft = keep;
        var hit = bodyEl.querySelector('.an-bond-dict-cell[data-hit="1"]');
        if (hit && hit.scrollIntoView) { /* لا نحرّك الشاشة عند الاختيار */ }
      });
    });

    if (sel) {
      var e = ELEMENTS.filter(function (x) { return x[0] === sel; })[0];
      if (e) {
        bodyEl.querySelector('.an-bond-dict-detail-holder').innerHTML =
          '<div class="an-bond-dict-detail">' +
            '<div class="an-bond-dict-big">' + esc(e[1]) + '</div>' +
            '<div class="an-bond-dict-nm">' + esc(definite(e[2])) + '</div>' +
            '<div class="an-bond-dict-mt">العدد الذري: <b>' + e[0] + '</b></div>' +
            (e[5] ? '<span class="an-bond-dict-inbook">في منهجها</span>' : '') +
          '</div>';
      }
    }

    if (q) {
      var first = bodyEl.querySelector('.an-bond-dict-cell[data-hit="1"]');
      if (first && first.scrollIntoView) {
        try { first.scrollIntoView({ block: 'nearest', inline: 'center' }); } catch (err) {}
      }
    }
  }

  function renderIndex(q) {
    var list = ELEMENTS.slice().sort(function (a, b) {
      return a[1] < b[1] ? -1 : (a[1] > b[1] ? 1 : 0);
    }).filter(function (e) { return matchEl(e, q); });

    if (!list.length) { bodyEl.innerHTML = '<div class="an-bond-dict-empty">مفيش نتايج</div>'; return; }

    bodyEl.innerHTML =
      '<p class="an-bond-dict-note">مرتّب أبجديًا بالرمز: الرمز ← الاسم ← العدد الذري.</p>' +
      list.map(function (e) {
        return '<div class="an-bond-dict-row" data-book="' + e[5] + '">' +
          '<span class="an-bond-dict-s">' + esc(e[1]) + '</span>' +
          '<span class="an-bond-dict-n">' + esc(definite(e[2])) + '</span>' +
          '<span class="an-bond-dict-z">' + e[0] + '</span>' +
        '</div>';
      }).join('');
  }

  function renderEqs(q) {
    var list = EQS.filter(function (x) {
      if (!q) return true;
      return (x.l + ' ' + x.r + ' ' + x.t).toLowerCase().indexOf(q) > -1;
    });
    if (!list.length) { bodyEl.innerHTML = '<div class="an-bond-dict-empty">مفيش نتايج</div>'; return; }

    bodyEl.innerHTML =
      '<p class="an-bond-dict-note">' + withIso('معادلات الوحدة الأولى زي ما هي في الكتاب، بالحالات: (s) صلب، (l) سائل، (g) غاز، (aq) محلول مائي.') + '</p>' +
      list.map(function (x) {
        return '<div class="an-bond-dict-eq">' +
          '<span class="an-bond-dict-chip">' + esc(x.t) + '</span>' +
          '<span class="an-bond-dict-pg">ص' + ar(x.p) + '</span>' +
          '<div class="an-bond-dict-f">' +
            '<span>' + esc(x.l) + '</span>' +
            '<span class="an-bond-dict-ar">→' + (x.h ? '<em>Δ</em>' : '') + '</span>' +
            '<span>' + esc(x.r) + '</span>' +
          '</div>' +
          (x.n ? '<div class="an-bond-dict-n2">' + esc(x.n) + '</div>' : '') +
        '</div>';
      }).join('');
  }

  function renderBalance() {
    var html =
      '<p class="an-bond-dict-note">القسم ده <b>إضافة توضيحية</b> مش نص الكتاب: الكتاب بيطلب معادلات موزونة (ص١٤ س٣، ص٢٤ س٤) من غير ما يشرح الخطوات.</p>' +
      '<ol class="an-bond-dict-steps">' + STEPS.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol>' +
      '<p class="an-bond-dict-note">أمثلة من الكتاب:</p>' +
      '<div class="an-bond-dict-ex"><div class="an-bond-dict-f">2Mg + O₂ → 2MgO</div>' +
        '<div class="an-bond-dict-why">' + withIso('الماغنسيوم ظاهر مرة واحدة في كل ناحية. الأكسجين في اليمين ذرة واحدة، وفي الشمال ذرتين، فمحتاج 2MgO؛ وبعدها الماغنسيوم بقى ذرتين في اليمين، فحط 2Mg على الشمال.') + '</div></div>' +
      '<div class="an-bond-dict-ex"><div class="an-bond-dict-f">3Fe + 2O₂ → Fe₃O₄</div>' +
        '<div class="an-bond-dict-why">' + withIso('الصيغة Fe₃O₄ بتقولك الأرقام من الأول: ٣ حديد و٤ أكسجين، فالحديد 3Fe والأكسجين 2O₂.') + '</div></div>' +
      '<div class="an-bond-dict-ex"><div class="an-bond-dict-f">CH₄ + 2O₂ → CO₂ + 2H₂O</div>' +
        '<div class="an-bond-dict-why">' + withIso('ابدأ بالكربون (واحد = واحد)، بعدين الهيدروجين (٤ = ٤) فتحط 2H₂O، وأخيرًا الأكسجين: ٢ + ٢ = ٤، فمحتاج 2O₂.') + '</div></div>' +
      '<p class="an-bond-dict-note">جرّب بنفسك — غيّر المعاملات لحد ما تتوازن:</p>' +
      PRACTICE.map(function (p) { return practiceHtml(p); }).join('');

    bodyEl.innerHTML = html;
    PRACTICE.forEach(bindPractice);
  }

  function practiceHtml(p) {
    var ps = practiceState[p.id] || (practiceState[p.id] = { c: {}, done: false });
    function sp(sym, i) {
      var v = ps.c[i] || 1;
      return '<span class="an-bond-dict-sp">' +
        '<span class="an-bond-dict-co">' +
          '<button type="button" data-p="' + p.id + '" data-i="' + i + '" data-d="-1">−</button>' +
          '<span>' + v + '</span>' +
          '<button type="button" data-p="' + p.id + '" data-i="' + i + '" data-d="1">+</button>' +
        '</span>' +
        '<span>' + esc(sym) + '</span>' +
      '</span>';
    }
    var l = p.l.map(function (s, i) { return sp(s, i); }).join(' <span>+</span> ');
    var r = p.r.map(function (s, i) { return sp(s, p.l.length + i); }).join(' <span>+</span> ');
    return '<div class="an-bond-dict-pr" data-pr="' + p.id + '">' +
      '<div class="an-bond-dict-f">' + l + ' <span class="an-bond-dict-ar">→</span> ' + r + '</div>' +
      '<div class="an-bond-dict-tbl-holder"></div>' +
      '<div class="an-bond-dict-check"><button type="button" data-check="' + p.id + '">اتأكد</button>' +
        '<button type="button" data-reset="' + p.id + '">صفّر</button></div>' +
      '<div class="an-bond-dict-fb"></div>' +
    '</div>';
  }

  function bindPractice(p) {
    var holder = bodyEl.querySelector('[data-pr="' + p.id + '"]');
    if (!holder) return;
    holder.querySelectorAll('[data-d]').forEach(function (b) {
      b.addEventListener('click', function () {
        var ps = practiceState[p.id];
        var i = +b.getAttribute('data-i');
        var d = +b.getAttribute('data-d');
        var v = (ps.c[i] || 1) + d;
        if (v < 1) v = 1; if (v > 9) v = 9;
        ps.c[i] = v;
        ps.done = false;
        refreshPractice(p);
      });
    });
    holder.querySelector('[data-check]').addEventListener('click', function () {
      checkPractice(p);
    });
    holder.querySelector('[data-reset]').addEventListener('click', function () {
      practiceState[p.id] = { c: {}, done: false };
      refreshPractice(p);
      var h2 = bodyEl.querySelector('[data-pr="' + p.id + '"] .an-bond-dict-fb');
      if (h2) h2.innerHTML = '';
    });
    refreshPractice(p);
  }

  function refreshPractice(p) {
    var holder = bodyEl.querySelector('[data-pr="' + p.id + '"]');
    if (!holder) return;
    var ps = practiceState[p.id];
    var counts = balanceCounts(p, ps.c);
    var rows = Object.keys(counts).map(function (sym) {
      var L = counts[sym].l, R = counts[sym].r;
      return '<tr><td>' + esc(sym) + '</td><td class="' + (L === R ? 'eq' : 'ne') + '">' + L + '</td>' +
        '<td class="' + (L === R ? 'eq' : 'ne') + '">' + R + '</td></tr>';
    }).join('');
    holder.querySelector('.an-bond-dict-tbl-holder').innerHTML =
      '<table class="an-bond-dict-tbl"><thead><tr><th>العنصر</th><th>شمال</th><th>يمين</th></tr></thead><tbody>' + rows + '</tbody></table>';
    var f = holder.querySelector('.an-bond-dict-f');
    f.innerHTML = practiceHtmlInner(p);
    holder.querySelectorAll('[data-d]').forEach(function (b) {
      b.addEventListener('click', function () {
        var i = +b.getAttribute('data-i'), d = +b.getAttribute('data-d');
        var v = (ps.c[i] || 1) + d;
        if (v < 1) v = 1; if (v > 9) v = 9;
        ps.c[i] = v; ps.done = false; refreshPractice(p);
      });
    });
  }

  function practiceHtmlInner(p) {
    var ps = practiceState[p.id];
    function sp(sym, i) {
      var v = ps.c[i] || 1;
      return '<span class="an-bond-dict-sp">' +
        '<span class="an-bond-dict-co">' +
          '<button type="button" data-p="' + p.id + '" data-i="' + i + '" data-d="-1">−</button>' +
          '<span>' + v + '</span>' +
          '<button type="button" data-p="' + p.id + '" data-i="' + i + '" data-d="1">+</button>' +
        '</span><span>' + esc(sym) + '</span></span>';
    }
    return p.l.map(function (s, i) { return sp(s, i); }).join(' <span>+</span> ') +
      ' <span class="an-bond-dict-ar">→</span> ' +
      p.r.map(function (s, i) { return sp(s, p.l.length + i); }).join(' <span>+</span> ');
  }

  function balanceCounts(p, c) {
    var out = {};
    p.l.forEach(function (s, i) {
      var k = parseFormula(s), co = c[i] || 1;
      Object.keys(k).forEach(function (sym) {
        out[sym] = out[sym] || { l: 0, r: 0 };
        out[sym].l += k[sym] * co;
      });
    });
    p.r.forEach(function (s, i) {
      var k = parseFormula(s), co = c[p.l.length + i] || 1;
      Object.keys(k).forEach(function (sym) {
        out[sym] = out[sym] || { l: 0, r: 0 };
        out[sym].r += k[sym] * co;
      });
    });
    return out;
  }

  function checkPractice(p) {
    var ps = practiceState[p.id];
    var counts = balanceCounts(p, ps.c);
    var ok = Object.keys(counts).every(function (s) { return counts[s].l === counts[s].r; });
    var coeffs = [];
    for (var i = 0; i < p.l.length + p.r.length; i++) coeffs.push(ps.c[i] || 1);
    var smallest = coeffs.join(',') === p.sol.join(',');
    var fb = bodyEl.querySelector('[data-pr="' + p.id + '"] .an-bond-dict-fb');
    if (!fb) return;
    if (ok && smallest) {
      fb.innerHTML = '<span class="ok">موزونة صح ✔</span> — ودي أبسط صورة.';
    } else if (ok) {
      fb.innerHTML = '<span class="ok">موزونة</span> — بس دي مضاعفات. جرّب أبسط أرقام ممكنة.';
    } else {
      var bad = Object.keys(counts).filter(function (s) { return counts[s].l !== counts[s].r; });
      fb.innerHTML = '<span class="bad">لسه مش موزونة</span> — راجع: ' + withIso(bad.join('، ')) +
        '<div class="an-bond-dict-why">' + withIso(p.hint) + '</div>';
    }
  }

  /* ---------------------------------------------------------------- فتح/قفل */

  var prevOverflow = '';

  function open(q) {
    if (!root) build();
    if (typeof q === 'string' && q) {
      inputEl.value = q;
      tab = 'index';
    }
    root.setAttribute('data-open', '1');
    prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    render();
    try { inputEl.focus({ preventScroll: true }); } catch (e) {}
    if (typeof q === 'string' && q) { try { inputEl.setSelectionRange(q.length, q.length); } catch (e) {} }
  }

  function close() {
    if (!root) return;
    root.setAttribute('data-open', '0');
    document.body.style.overflow = prevOverflow || '';
    try { inputEl.blur(); } catch (e) {}
  }

  function toggle() {
    if (!root) build();
    if (root.getAttribute('data-open') === '1') close(); else open();
  }

  /* ------------------------------------------------------------- التسجيل */

  var fabEl = null;
  function showFab(on) { if (fabEl) fabEl.style.display = on ? 'flex' : 'none'; }

  var api = {
    version: VERSION,
    open: open,
    close: close,
    toggle: toggle,
    search: function (q) { open(q); },
    showFab: showFab,
    elements: ELEMENTS,
    equations: EQS,
    count: ELEMENTS.length
  };
  window.AzharChemDict = api;

  function boot() {
    if (document.querySelector('.an-bond-dict-fab')) return;
    build();
    fabEl = buildFab();
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();
