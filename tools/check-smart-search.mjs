/* بوابة البحث الذكي: بتحمّل بيانات التطبيق الحقيقية (الدروس + بنوك الأسئلة + شرح العلوم)
   وتشغّل smart-search.js في سياق معزول، وبعدين تقيس ٣ حاجات:

   ١) البحث: ١٥ استعلام (أخطاء إملائية، همزات، تاء مربوطة، ى/ي، رموز وصيغ، أرقام هندية)
      وكل واحد لازم يرجّع المستند الصح، وزمن الاستجابة أقل من ٥٠ مللي.
   ٢) فهم السؤال: ٢٤ سؤال (عامية وفصحى ورمز) لازم كل واحد يرجّع **جواب** صح
      من نص الكتاب بصفحته، مش قايمة نتائج.
   ٣) الصدق: ٦ أسئلة إجابتها مش في الكتاب — لازم يرد «ده مش في الكتاب» وميألّفش جواب.
   وكمان فحوص ثابتة: صفر شبكة، صفر مكتبات، كل الكلاسات ببادئة azss-،
   والملف مش بيكتب في بيانات التطبيق.

   التشغيل: node tools/check-smart-search.mjs [root]
   */
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const root = process.argv[2] ? process.argv[2] : dirname(dirname(fileURLToPath(import.meta.url)));
const FILE = 'smart-search.js';

/* ---------------- تحميل بيانات التطبيق زي ما index.html بيحمّلها ---------------- */
const LESSON_FILES = [
  'data-subjects.js', 'data-lessons.js', 'data-lessons-fiqh.js', 'data-lessons-english.js',
  'data-lessons-osoul2.js', 'data-lessons-fiqh-b1.js', 'data-lessons-fiqh-b2.js',
  'data-lessons-fiqh-b3.js', 'data-lessons-fiqh-b4.js', 'data-lessons-arabic2.js',
  'data-explain-science.js'
];
function loadEngine() {
  const win = {};
  const ctx = vm.createContext({ window: win, console, Date, Math, JSON });
  const missing = [];
  for (const f of LESSON_FILES) {
    const p = join(root, f);
    if (!existsSync(p)) { missing.push(f); continue; }
    vm.runInContext(readFileSync(p, 'utf8'), ctx, { timeout: 30000 });
  }
  const banks = readdirSync(root).filter((f) => /^data-bank-[a-z0-9-]+\.js$/.test(f)).sort();
  for (const f of banks) {
    try { vm.runInContext(readFileSync(join(root, f), 'utf8'), ctx, { timeout: 30000 }); }
    catch (e) { missing.push(f + ' (' + e.message + ')'); }
  }
  vm.runInContext(readFileSync(join(root, FILE), 'utf8'), ctx, { timeout: 30000 });
  return { win, ctx, missing, banks: banks.length };
}

/* ---------------- الحالات ---------------- */
/* البحث: docFind = دالة على المستند، لازم تطلع في أول minRank نتيجة */
const SEARCH_CASES = [
  { q: 'المنادي', why: 'ى/ي', find: (d) => d.kind === 'lesson' && d.title.includes('المنادى'), minRank: 3 },
  { q: 'الماغنيسيوم', why: 'ى/ي', find: (d) => d.title.includes('ماغنسيوم'), minRank: 5 },
  { q: 'الصوديم', why: 'حرف ناقص (تقريب)', find: (d) => d.title === 'صوديوم', minRank: 5, fuzzy: true },
  { q: 'التفاعلات الكيميايه', why: 'ة/ه', find: (d) => d.key === 'science:0:0', minRank: 5 },
  { q: 'اكسيد الحديد المغناطيسي', why: 'همزة', find: (d) => d.title.includes('أكسيد الحديد'), minRank: 3 },
  { q: 'Al', why: 'رمز', find: (d) => d.sym === 'Al', minRank: 1 },
  { q: 'Al2O3', why: 'صيغة', find: (d) => d.formula === 'Al2O3', minRank: 1 },
  { q: 'al₂o₃', why: 'صيغة بأرقام سفلية', find: (d) => d.formula === 'Al2O3', minRank: 1 },
  { q: 'H2O', why: 'صيغة', find: (d) => d.title === 'الماء', minRank: 1 },
  { q: 'المدثر ١٨', why: 'أرقام هندية', find: (d) => d.text.includes('المدثر'), minRank: 5 },
  { q: 'التدبر', why: 'تاء مربوطة + بحث بكلمة', find: (d) => d.key === 'arabic2:0:0', minRank: 5 },
  { q: 'دليل اليونيفرسال', why: 'مصطلح', find: (d) => d.key === 'science:0:0', minRank: 3 },
  { q: 'متسلسلة النشاط', why: 'مصطلح', find: (d) => d.key === 'science:0:0', minRank: 8 },
  { q: 'الصخور الرسوبية', why: 'مصطلح', find: (d) => d.key === 'science:3:0', minRank: 5 },
  { q: 'Pilgrimage', why: 'إنجليزي', find: (d) => d.key === 'english:0:2', minRank: 5 }
];

/* السؤال: لازم state=answer + النص المتوقع داخل الجواب (من الكتاب أو القاموس) */
const QA_CASES = [
  { q: 'إيه رمز الصوديوم؟', src: 'dict', has: ['Na'] },
  { q: 'ايه هو رمز الالومنيوم', src: 'dict', has: ['Al'] },
  { q: 'إيه العدد الذري للأكسجين؟', src: 'dict', has: ['٨'] },
  { q: 'تكافؤ الألومنيوم كام؟', src: 'dict', has: ['3'] },
  { q: 'إيه صيغة كربونات الكالسيوم؟', src: 'dict', has: ['CaCO3'] },
  { q: 'إيه صيغة الماء', src: 'dict', has: ['H2O'] },
  { q: 'Al₂O₃ ده إيه؟', src: 'dict', has: ['أكسيد الألومنيوم'] },
  { q: 'ايه اسم العنصر اللي رمزه Pb', src: 'dict', has: ['رصاص'] },
  { q: 'إيه معادلة تفاعل الصوديوم مع الماء؟', src: 'book', has: ['2Na', '2NaOH'] },
  { q: 'ليه الألومنيوم مش بيتفاعل فورًا مع الحمض؟', src: 'book', has: ['طبقة'] },
  { q: 'امتى بتتكون الصخور الرسوبية؟', src: 'book', has: ['الصخور الرسوبية'] },
  { q: 'يعني إيه التفكر؟', src: 'book', has: ['إعمال العقل'] },
  { q: 'الفرق بين التفكر والتدبر', src: 'book', has: ['التدبر'] },
  { q: 'اذكر أدوات النداء', src: 'book', has: ['يا', 'الهمزة'] },
  { q: 'إيه أنواع التفاعلات الكيميائية؟', src: 'book', has: ['الاتحاد المباشر'] },
  { q: 'كام موضع جه فيه مادة ف-ك-ر في القرآن؟', src: 'book', has: ['ثمانية عشر'] },
  { q: 'فين درس المنادى؟', src: 'book', has: ['المنادى'] },
  { q: 'مين محمد علي؟', src: 'book', has: ['محمد علي'] },
  { q: 'إيه هو التدبر', src: 'book', has: ['التدبر'] },
  { q: 'إيه علامات حدوث التفاعل الكيميائي؟', src: 'book', has: ['اللون'] },
  { q: 'امتى بيتحول لون كلوريد الفضة للبنفسجي؟', src: 'book', has: ['الضوء'] },
  { q: 'الفرق بين الانتخاب الطبيعي والصناعي', src: 'book', has: ['الصناعي'] },
  { q: 'كام نوع للتفاعلات الكيميائية؟', src: 'book', has: ['أربعة'] },
  { q: 'ليه الصوديوم بيتفاعل مع الماء؟', src: 'book', has: ['الصوديوم'] },
  { q: 'إيه رمز الصوديم؟', src: 'dict', has: ['Na', 'قرّبت'] },
  { q: 'ايه هو رمز الاكسجين', src: 'dict', has: ['O'] }
];

/* الصدق: إجابتها مش في الكتاب — لازم يقول «مش في» وميألّفش */
const MISS_CASES = [
  { q: 'إيه عاصمة فرنسا؟' },
  { q: 'إيه صيغة حمض الكبريتيك؟' },
  { q: 'امتى اتولد صلاح الدين الأيوبي؟' },
  { q: 'إيه قانون نيوتن التاني؟' },
  { q: 'العدد الذري للنيتروجين' },
  { q: 'مين أول خليفة أموي؟' }
];

/* ---------------- مساعدات ---------------- */
function answerText(a) {
  const bits = [a.headline || '', a.body || '', a.sourceLabel || '', a.note || ''];
  for (const it of a.items || []) bits.push(it.text || '', it.label || '');
  for (const n of a.nearText || []) bits.push(n.text || '');
  return bits.join(' | ');
}
let fails = 0;
function ok(cond, label, detail) {
  if (cond) { console.log('  ✓ ' + label); return true; }
  fails++;
  console.log('  ✗ ' + label + (detail ? ' — ' + detail : ''));
  return false;
}

/* ---------------- ١) فحوص ثابتة على الملف ---------------- */
console.log('== فحوص الملف ==');
const src = readFileSync(join(root, FILE), 'utf8');
ok(!/\bfetch\s*\(|XMLHttpRequest|WebSocket|navigator\.sendBeacon/.test(src), 'صفر شبكة: مفيش fetch/XHR/WebSocket');
ok(!/https?:\/\//.test(src), 'صفر روابط شبكة في الكود');
ok(!/\bimport\s|\brequire\s*\(/.test(src), 'صفر مكتبات: مفيش import/require');
ok(/prefers-reduced-motion/.test(src), 'prefers-reduced-motion موجود');
ok(!/(window|W)\.(LESSONS|QUIZZES|EXPLAIN|SUBJECTS)\s*=/.test(src), 'مش بيكتب في بيانات التطبيق');
ok(/AZHAR_SMART_SEARCH/.test(src), 'الاسم العام ببادئة AZHAR_SMART_SEARCH');

/* ---------------- تحميل المحرك ---------------- */
const t0 = Date.now();
const { win, missing } = loadEngine();
const buildMs = Date.now() - t0;
if (missing.length) { console.log('  ! ملفات مش موجودة: ' + missing.join(', ')); }
const S = win.AZHAR_SMART_SEARCH;
const LESSONS = win.LESSONS || {};
const QUIZZES = win.QUIZZES || {};
const UI = win.AZHAR_SMART_SEARCH_UI;
if (!S) { console.error('FAIL: smart-search.js ماسجّلش window.AZHAR_SMART_SEARCH'); process.exit(1); }
const b0 = Date.now();
const st = S.stats();
const idxMs = Date.now() - b0;
console.log('  المستندات: ' + st.docs + ' (دروس ' + st.lessons + '، أسئلة ' + st.questions +
  '، قاموس ' + st.dictionary + ') — المفردات ' + st.vocab);
console.log('  بناء الفهرس: ' + idxMs + ' مللي (مرة واحدة عند الخمول، مش وقت الكتابة) — تحميل الملفات: ' + buildMs + ' مللي');
ok(idxMs < 1500, 'بناء الفهرس أقل من ١.٥ ثانية على جهاز واحد');

/* ---------------- ٢) البحث ---------------- */
console.log('\n== البحث (' + SEARCH_CASES.length + ' استعلام) ==');
const times = [];
for (const c of SEARCH_CASES) {
  const res = S.search(c.q);
  const rank = res.hits.findIndex((h) => { try { return c.find(h.doc); } catch (e) { return false; } });
  const ms = res.ms;
  times.push(ms);
  const label = '«' + c.q + '» (' + c.why + ')';
  ok(rank >= 0 && rank < c.minRank, label + ' → نتيجة صح في المركز ' + (rank + 1), 'مفيش نتيجة مطابقة في أول ' + c.minRank);
  if (c.fuzzy) ok(res.fuzzy === true, '  وبيقول إنه قرّب', 'res.fuzzy مش متظبط');
  ok(ms < 50, '  الزمن ' + ms + ' مللي < ٥٠');
}
const maxMs = Math.max.apply(null, times);
const medMs = times.slice().sort((a, b) => a - b)[Math.floor(times.length / 2)];
console.log('  الزمن: أعلى ' + maxMs + ' مللي، وسيط ' + medMs + ' مللي');
ok(maxMs < 50, 'أعلى زمن بحث أقل من ٥٠ مللي');

/* ---------------- ٣) فهم السؤال ---------------- */
console.log('\n== فهم السؤال (' + QA_CASES.length + ' سؤال) ==');
const askTimes = [];
for (const c of QA_CASES) {
  const a = S.ask(c.q);
  askTimes.push(a.ms);
  const txt = answerText(a);
  const got = c.has.filter((h) => txt.includes(h));
  const label = '«' + c.q + '» → ' + (a.headline || a.state);
  const pass = a.state === 'answer' && a.source === c.src && got.length === c.has.length;
  ok(pass, label, 'state=' + a.state + ' src=' + a.source + ' ناقص: ' + c.has.filter((h) => !txt.includes(h)).join(',') + ' | ' + txt.slice(0, 120));
  if (a.state === 'answer' && a.source === 'book') {
    const pages = (a.items || []).map((i) => i.page).filter(Boolean);
    ok(pages.length > 0, '  ومعاها صفحة من الكتاب (' + pages.slice(0, 2).join(' / ') + ')');
  }
}
console.log('  الزمن: أعلى ' + Math.max.apply(null, askTimes) + ' مللي');

/* ---------------- ٤) الصدق: مش في الكتاب ---------------- */
console.log('\n== الصدق (' + MISS_CASES.length + ' سؤال إجابته مش في الكتاب) ==');
for (const c of MISS_CASES) {
  const a = S.ask(c.q);
  const txt = answerText(a);
  const saysMiss = /مش في/.test(txt);
  ok(a.state !== 'answer' && saysMiss, '«' + c.q + '» → ' + (a.headline || a.state), 'ردّ بجواب: ' + txt.slice(0, 140));
}

/* ---------------- ٥) أهداف التنقّل: كل نتيجة معاها مكانها من نفس الداتا ---------------- */
console.log('\n== أهداف التنقّل (من الداتا) ==');
{
  const NAV = ['إيه رمز الصوديوم؟', 'ناتج تفاعل الصوديوم مع الماء', 'امتى بتتكون الصخور الرسوبية؟',
    'الصوديم', 'إيه معادلة تفاعل الصوديوم مع الماء؟', 'الظهار تعريفه وأركانه'];
  let checked = 0, bad = [];
  for (const q of NAV) {
    const res = S.search(q);
    for (const hit of res.hits.slice(0, 6)) {
      const go = S.goFor(hit.doc, hit.snippet);
      checked++;
      if (!go) { bad.push(q + ' → ' + hit.doc.kind + ':' + hit.doc.title.slice(0, 30) + ' (مفيش هدف)'); continue; }
      if (go.t === 'lesson') {
        if (!LESSONS[go.k]) bad.push(q + ' → درس مش موجود: ' + go.k);
      } else if (go.t === 'quiz') {
        const bag = QUIZZES[go.q];
        if (!bag || !bag.questions[go.i]) { bad.push(q + ' → سؤال مش موجود: ' + go.q + '#' + go.i); continue; }
        const want = String(hit.doc.title).slice(0, 28);
        if (String(bag.questions[go.i].q).slice(0, 28) !== want) bad.push(q + ' → رقم السؤال مش مطابق لنصه');
      }
    }
  }
  ok(bad.length === 0, 'كل نتيجة (' + checked + ') معاها هدف تنقّل صحيح من الداتا', bad.slice(0, 3).join(' | '));
  /* قاموس: الصفحة بتتحوّل لدرس موجود */
  const key = S.lessonForPage('science', 'ص ٦');
  ok(!!LESSONS[key], 'صفحة القاموس (ص ٦) بتتحوّل لدرس موجود: ' + key);
  /* كلمة بغلطة حرف: أول نتيجة معاها هدف */
  const typo = S.search('الصوديم');
  ok(typo.hits.length > 0 && !!S.goFor(typo.hits[0].doc, typo.hits[0].snippet),
    'كلمة بغلطة حرف واحد (الصوديم): أول نتيجة معاها هدف تنقّل');
  /* كلمات قريبة موجودة فعلًا لما مفيش نتيجة */
  const words = S.suggestWords('زئبقق', 3);
  ok(words.length > 0 && words.every((w) => S.search(w).hits.length > 0),
    'لما مفيش نتيجة: أقرب كلمات موجودة فعلًا (' + words.join('، ') + ')');
}

/* ---------------- ٦) العرض: تظليل + عزل الرموز + بادئة الكلاسات ---------------- */
console.log('\n== العرض ==');
const html = UI.render('إيه رمز الصوديوم؟');
ok(/<mark class="azss-mark">/.test(html) || /azss-mark/.test(html), 'التظليل موجود في الكود');
ok(/<bdi dir="ltr"/.test(html), 'الرمز معزول LTR (<bdi dir="ltr">)');
const classes = [...html.matchAll(/class="([^"]*)"/g)].map((m) => m[1]).join(' ').split(/\s+/).filter(Boolean);
const bad = classes.filter((c2) => c2.indexOf('azss-') !== 0);
ok(bad.length === 0, 'كل الكلاسات ببادئة azss-', 'كلاسات من غير بادئة: ' + bad.slice(0, 5).join(','));
const html2 = UI.render('Al₂O₃');
ok(/Al2O3/.test(html2) && /azss-ans/.test(html2), 'بطاقة جواب للصيغة');

/* ---------------- النتيجة ---------------- */
console.log('');
if (fails) { console.error('FAIL: ' + fails + ' فحص فشل.'); process.exit(1); }
console.log('OK: البحث بيرجع نتائج صح، الجواب من الكتاب بصفحته، والمش-في-الكتاب بيقولها صريح.');
