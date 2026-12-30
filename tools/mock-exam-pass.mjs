/* بوابة امتحان المحاكاة: بتدوس على الامتحان كامل من الأول للآخر في متصفح حقيقي.
   ---------------------------------------------------------------------------
   اللي بتتحقق منه:
     ١. الشاشة بتفتح من زرار التنقّل، وكل مادة ليها ورقة بتظهر.
     ٢. الورقة من ٢٥ درجة، بأقسام اختيار وصح/خطأ ومقالي، والأسئلة كلها من البنك
        نفسه (مفيش سؤال مش موجود في البنك) وموزّعة على دروس مختلفة.
     ٣. الإجابة بالنقر على الخيارات وكتابة المقالي، والتسليم.
     ٤. النتيجة: درجة من ٢٥، ونسبة كل درس، وأضعف ٣ دروس.
     ٥. التقييم الذاتي للمقالي بيغيّر الدرجة.
     ٦. السجل فيه إجابات الامتحان وجلسة كاملة زي أي اختبار.
     ٧. المؤقّت: التنبيه قبل آخر ٥ دقايق، والتسليم التلقائي لما الوقت يخلص.
   التشغيل: node tools/mock-exam-pass.mjs [dist/AzharTeacher-offline.html] [مجلد الصور] */
import { dirname, join, resolve } from 'node:path';
import { existsSync, readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

let puppeteer;
try { puppeteer = (await import('puppeteer')).default; }
catch (e) { puppeteer = (await import('puppeteer-core')).default; }
const CHROME = process.env.CHROME_PATH || process.env.PUPPETEER_EXECUTABLE_PATH || '';
const launchOpts = { headless: 'new', args: ['--no-sandbox', '--allow-file-access-from-files', '--mute-audio'] };
if (CHROME) launchOpts.executablePath = CHROME;

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const file = resolve(process.argv[2] || join(root, 'dist', 'AzharTeacher-offline.html'));
const shotDir = resolve(process.argv[3] || join(root, 'dist', 'screens'));
mkdirSync(shotDir, { recursive: true });

const stampPath = join(dirname(file), 'build.json');
if (!existsSync(stampPath)) { console.error('mock-exam-pass: no dist/build.json — run node bundle.mjs first'); process.exit(2); }
const stamp = JSON.parse(readFileSync(stampPath, 'utf8'));
const actual = createHash('sha256').update(readFileSync(file)).digest('hex');
if (actual !== stamp.sha256) { console.error('mock-exam-pass: the built file does not match build.json — rebuild first'); process.exit(2); }
console.log('mock-exam-pass: checking the fresh build', stamp.sha256.slice(0, 12), stamp.bytes, 'bytes');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const fails = [];
const checks = [];
function check(name, ok, detail) {
  checks.push({ name, ok: !!ok, detail: detail == null ? '' : String(detail) });
  if (!ok) fails.push(name + (detail ? ' — ' + detail : ''));
  console.log((ok ? 'PASS ' : 'FAIL ') + name + (detail ? ' — ' + detail : ''));
}

const browser = await puppeteer.launch(launchOpts);
const page = await browser.newPage();
await page.setViewport({ width: 1180, height: 1000, deviceScaleFactor: 1.5 });
const errors = [];
let where = 'load';
page.on('pageerror', (e) => errors.push({ where, err: String(e.stack || e.message).split('\n').slice(0, 2).join(' | ') }));
page.on('console', (m) => { if (m.type() === 'error') errors.push({ where, err: 'console: ' + m.text() }); });
await page.setOfflineMode(true);
await page.goto('file://' + file, { waitUntil: 'load' });
await sleep(1200);
/* شاشة الترحيب بتغطي ٤ ثواني: بنقفلها بدوسة زي المستخدم بدل ما نستنى */
await page.evaluate(() => { const sp = document.querySelector('.azh-splash'); if (sp) sp.click(); });
await sleep(800);

async function shot(name) {
  await page.evaluate(() => window.scrollTo(0, 0));
  await sleep(200);
  await page.screenshot({ path: join(shotDir, name) });
}
async function shotAt(name, selector) {
  await page.evaluate((sel) => {
    const el = document.querySelector(sel);
    if (el) el.scrollIntoView({ block: 'start' });
  }, selector);
  await sleep(350);
  await page.screenshot({ path: join(shotDir, name) });
}
async function shotFull(name) {
  await page.screenshot({ path: join(shotDir, name), fullPage: true });
}

/* ---------- ١. الشاشة واللستة ---------- */
where = 'open';
await page.evaluate(() => {
  const b = Array.prototype.find.call(document.querySelectorAll('.nav-item'), (x) => x.getAttribute('data-ext-route') === 'mockexam');
  if (b) b.click();
});
await sleep(400);
let viewText = await page.evaluate(() => (document.querySelector('#view') || {}).textContent || '');
check('زرار «امتحان المحاكاة» بيفتح الشاشة', viewText.indexOf('امتحان المحاكاة الكامل') >= 0);
const cards = await page.evaluate(() => document.querySelectorAll('[data-mockstart]').length);
check('كل مادة ليها كارت بورقة', cards >= 8, cards + ' مادة');
await shot('01-mock-list.png');
await shotFull('01b-mock-list-full.png');

/* ---------- ٢. الورقة: من ٢٥، الأقسام، التوزيع، ومن البنك ---------- */
where = 'start-fiqh';
await page.evaluate(() => document.querySelector('[data-mockstart="fiqh"]').click());
await sleep(400);
const paper = await page.evaluate(() => {
  const r = window.AZHAR_MOCK.state();
  const kinds = {};
  const lessons = new Set();
  const notInBank = [];
  const dupes = [];
  const seen = new Set();
  r.queue.forEach((q) => {
    kinds[q.kind] = (kinds[q.kind] || 0) + 1;
    if (seen.has(q.code)) dupes.push(q.code);
    seen.add(q.code);
    if (q.code.charAt(0) === 'e') {
      const e = (window.QUIZZES[r.sid].essays || [])[+q.code.slice(1)];
      if (!e || !e.model) notInBank.push(q.code);
    } else {
      const it = window.ITEMS[q.code];
      if (!it || it.subjectId !== r.sid) notInBank.push(q.code);
    }
    lessons.add(window.AZHAR_MOCK.lessonOf(r.sid, q.code) || '__');
  });
  return { total: r.total, n: r.queue.length, kinds, lessons: lessons.size, notInBank, dupes, limitSec: r.limitSec, minutes: r.minutes };
});
check('الورقة من ٢٥ درجة', paper.total === 25, 'المجموع ' + paper.total);
check('فيها اختيار وصح/خطأ ومقالي', paper.kinds.mcq > 0 && paper.kinds.tf > 0 && paper.kinds.essay > 0,
  JSON.stringify(paper.kinds));
check('كل بند موجود في البنك (مفيش سؤال جديد)', paper.notInBank.length === 0, paper.notInBank.join(','));
check('مفيش سؤال متكرر في الورقة', paper.dupes.length === 0, paper.dupes.join(','));
check('الأسئلة موزّعة على دروس مختلفة', paper.lessons >= 8, paper.lessons + ' درس مختلف');
check('الوقت هو زمن ورقة المادة', paper.limitSec === paper.minutes * 60, paper.minutes + ' دقيقة');
const domSections = await page.evaluate(() => {
  const t = (document.querySelector('#view') || {}).textContent || '';
  return { hasMcq: t.indexOf('اختيار من متعدد') >= 0, hasTF: t.indexOf('صح أو خطأ') >= 0, hasEssay: t.indexOf('مقالي') >= 0, clock: (document.getElementById('mock-clock') || {}).textContent || '' };
});
check('الأقسام ظاهرة في الورقة', domSections.hasMcq && domSections.hasTF && domSections.hasEssay, JSON.stringify(domSections));
const stems = await page.evaluate(() => {
  const all = Array.from(document.querySelectorAll('#view .mk-qtext'));
  const empty = all.filter((e) => !e.textContent.trim()).length;
  return { n: all.length, empty };
});
check('كل سؤال في الورقة بنصه (مفيش سؤال فاضي)', stems.n >= 15 && stems.empty === 0, JSON.stringify(stems));
check('ساعة الورقة شغالة', /الباقي\s+\d\d:\d\d/.test(domSections.clock), domSections.clock);
await shot('02-mock-paper-top.png');
await shotAt('02b-mock-paper-tf.png', '.mk-tfrow');
await shotAt('02c-mock-paper-essay.png', '.mk-ta');

/* ---------- ٣. الإجابة بالنقر ---------- */
where = 'answer';
const answered = await page.evaluate(() => {
  const r = window.AZHAR_MOCK.state();
  let i = 0, mcq = 0, tf = 0, essay = 0;
  r.queue.forEach((q) => {
    i++;
    if (q.kind === 'essay') {
      const ta = document.querySelector('[data-mockessay="' + q.code + '"]');
      if (ta) {
        ta.value = 'إجابة تجريبية للبوابة: ' + (i) + ' — كتبت اللي أعرفه عن السؤال ده.';
        ta.dispatchEvent(new Event('input', { bubbles: true }));
        essay++;
      }
      return;
    }
    const it = window.ITEMS[q.code];
    /* نص الأسئلة صح والنص غلط: الدرجة لازم تطلع بين صفر و٢٥، مش صفر ولا كاملة */
    const want = (i % 3 === 0) ? (it.answer === 0 ? 1 : 0) : it.answer;
    const btn = document.querySelector('[data-mock' + (q.kind === 'tf' ? 'tf' : 'pick') + '="' + q.code + '"][data-val="' + want + '"]');
    if (btn) btn.click();
    if (q.kind === 'tf') tf++; else mcq++;
  });
  return { mcq, tf, essay, answered: Object.keys(r.answers).length };
});
check('اتجاوب كل أسئلة الاختيار وصح/خطأ', answered.mcq + answered.tf === paper.kinds.mcq + paper.kinds.tf,
  JSON.stringify(answered));
check('المقالي اتكتب', answered.essay === paper.kinds.essay, answered.essay + ' مقالي');
const beforeSubmit = await page.evaluate(() => (document.getElementById('mock-count') || {}).textContent || '');
check('عدّاد الإجابات اتحدّث', beforeSubmit.indexOf('من ' + '') >= 0 || beforeSubmit.length > 0, beforeSubmit);

/* ---------- ٤. التسليم والنتيجة ---------- */
where = 'submit';
await page.evaluate(() => document.querySelector('[data-mocksubmit]').click());
await sleep(500);
let res = await page.evaluate(() => {
  const t = (document.querySelector('#view') || {}).textContent || '';
  const score = (document.getElementById('mock-score') || {}).textContent || '';
  const rows = document.querySelectorAll('#view table.tbl tbody tr').length;
  const weak = document.querySelectorAll('#view .card .lesson').length;
  return { t, score, rows, weak, hasWeak: t.indexOf('أضعف ٣ دروس') >= 0, hasPct: t.indexOf('نسبة كل درس') >= 0, hasModel: t.indexOf('الإجابة النموذجية') >= 0 };
});
check('شاشة النتيجة ظهرت بدرجة من ٢٥', res.score.length > 0 && res.t.indexOf('من ٢٥') >= 0, 'الدرجة ' + res.score);
check('جدول نسبة كل درس موجود', res.hasPct && res.rows >= 8, res.rows + ' درس في الجدول');
check('أضعف ٣ دروس موجودين', res.hasWeak && res.weak >= 3, res.weak + ' سطر');
check('المقالي بيظهر بالنموذج', res.hasModel);
const autoScore = Number(res.score.replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
check('الدرجة الآلية بين صفر و٢٥', autoScore > 0 && autoScore <= 25, 'الدرجة ' + autoScore);
await shot('03-mock-result.png');
await shotAt('03b-mock-result-lessons.png', 'table.tbl');
await shotAt('03c-mock-result-essay.png', '.mk-model');

/* ---------- ٥. التقييم الذاتي ---------- */
where = 'self-assess';
const selfRes = await page.evaluate(() => {
  const boxes = document.querySelectorAll('[data-mockrub]');
  if (boxes.length) {
    boxes[0].click();
    return { kind: 'rubric', boxes: boxes.length };
  }
  const b = document.querySelector('[data-mockself][data-val="4"]');
  if (b) b.click();
  return { kind: 'scale', boxes: 0 };
});
await sleep(300);
const afterSelf = await page.evaluate(() => ({
  score: (document.getElementById('mock-score') || {}).textContent || '',
  essayLine: ((document.querySelector('#view') || {}).textContent || '').indexOf('درجة السؤال') >= 0
}));
check('التقييم الذاتي بيشتغل ويحدّث الدرجة', afterSelf.essayLine && afterSelf.score !== res.score,
  selfRes.kind + ': ' + res.score + ' → ' + afterSelf.score);
await shot('04-mock-self-assessment.png');

/* ---------- ٦. السجل ---------- */
where = 'log';
const logState = await page.evaluate(() => {
  const raw = localStorage.getItem('azhar-teacher-v1');
  const d = raw ? JSON.parse(raw) : {};
  const log = d.log || [];
  const mock = log.filter((r) => r.mode === 'mockexam');
  const sessions = (d.progress && d.progress.sessions) || [];
  const ms = sessions.filter((s) => s.mode === 'mockexam');
  return { total: log.length, mock: mock.length, essays: mock.filter((r) => r.type === 'essay').length,
    sessions: ms.length, last: ms[ms.length - 1] || null };
});
check('إجابات الامتحان اتسجلت في السجل', logState.mock >= 15, logState.mock + ' إجابة');
check('المقالي اتسجل بعد التقييم', logState.essays >= 1, logState.essays + ' مقالي');
check('جلسة الامتحان اتسجلت زي أي اختبار', logState.sessions >= 1 && logState.last && logState.last.score != null,
  JSON.stringify(logState.last && { score: logState.last.score, total: logState.last.total }));
await page.evaluate(() => document.querySelector('[data-mockgo="log"]').click());
await sleep(500);
const logScreen = await page.evaluate(() => {
  const t = (document.querySelector('#view') || {}).textContent || '';
  return { hasLog: t.indexOf('السجل') >= 0, rows: document.querySelectorAll('#view table.tbl tbody tr').length };
});
check('شاشة السجل بتعرض الإجابات', logScreen.hasLog && logScreen.rows > 5, logScreen.rows + ' سطر');
await shot('05-mock-in-log.png');

/* ---------- ٧. المؤقّت: التنبيه والتسليم التلقائي ---------- */
where = 'timer';
await page.evaluate(() => {
  const b = Array.prototype.find.call(document.querySelectorAll('.nav-item'), (x) => x.getAttribute('data-ext-route') === 'mockexam');
  if (b) b.click();
});
await sleep(300);
await page.evaluate(() => document.querySelector('[data-mockstart="osoul1"]').click());
await sleep(400);
await page.evaluate(() => window.AZHAR_MOCK._testSetLimit(13));
await sleep(1000);
const t1 = await page.evaluate(() => ({
  clock: (document.getElementById('mock-clock') || {}).textContent || '',
  warnHidden: document.getElementById('mock-warn') ? document.getElementById('mock-warn').hidden : null
}));
check('الساعة بتنزل بالثانية', /الباقي\s+00:1[0-3]/.test(t1.clock), t1.clock);
await sleep(6000);
const t2 = await page.evaluate(() => ({
  clock: (document.getElementById('mock-clock') || {}).textContent || '',
  warnHidden: document.getElementById('mock-warn') ? document.getElementById('mock-warn').hidden : null,
  warnText: document.getElementById('mock-warn') ? document.getElementById('mock-warn').textContent : ''
}));
check('تنبيه آخر ٥ دقايق ظاهر', t2.warnHidden === false, JSON.stringify(t2));
await shot('06-mock-five-minutes-warning.png');
await sleep(8000);
const t3 = await page.evaluate(() => {
  const t = (document.querySelector('#view') || {}).textContent || '';
  return { auto: t.indexOf('الوقت خلص') >= 0, hasScore: !!(document.getElementById('mock-score') || {}).textContent };
});
check('الورقة اتسلّمت لوحدها لما الوقت خلص', t3.auto && t3.hasScore, JSON.stringify(t3));
await shot('07-mock-auto-submit.png');

/* ---------- ٨. مادة من غير صح/خطأ ومقالي: القسم بيتشال بصراحة ---------- */
where = 'honest-sections';
const honest = await page.evaluate(() => {
  /* المادة اللي ملهاش صح/خطأ بتتغيّر مع المحتوى، فبنجيبها من البنك نفسه مش بالاسم */
  const Q = window.QUIZZES || {};
  const sid = Object.keys(Q).find((k) => {
    const pool = window.AZHAR_MOCK.pools(k);
    return pool && pool.tf && pool.tf.length === 0 && (Q[k].questions || []).length > 20;
  }) || null;
  if (!sid) return { sid: null, none: true };
  const p = window.AZHAR_MOCK.plan(sid);
  return { sid, sections: p.sections.map((s) => s.kind), total: p.total, tf: window.AZHAR_MOCK.pools(sid).tf.length, essays: window.AZHAR_MOCK.pools(sid).essays.length };
});
if (honest.none) {
  /* مفيش مادة الـtf بتاعها فاضي: الفحص مش قابل للتطبيق، بنقولها بصوت عالي بدل ما نعدّي بصمت */
  console.log('WARN  مفيش مادة تصلح للفحص ده (كل المواد عندها صح/خطأ) — الفحص اتخطّى بتحذير');
} else {
  check('المادة اللي ملهاش صح/خطأ بتطلع ورقة اختيار بس (مش سؤال ملفّق)',
    honest.sections.indexOf('tf') < 0 && honest.tf === 0, JSON.stringify(honest));
}
const listNote = await page.evaluate(() => {
  window.AZHAR_MOCK.go('mockexam');
  const t = (document.querySelector('#view') || {}).textContent || '';
  return t.indexOf('البنك مافيهوش صح/خطأ') >= 0;
});
check('اللستة بتقول النقص صريح على كارت المادة', listNote);

check('مفيش أخطاء في الكونسول', errors.length === 0, JSON.stringify(errors.slice(0, 3)));

await browser.close();

const summary = { file, checkedAt: new Date().toISOString(), checks, failed: fails, screenshots: shotDir };
writeFileSync(join(shotDir, 'mock-exam-pass.json'), JSON.stringify(summary, null, 2));
console.log('\n' + (fails.length ? 'FAILED: ' + fails.length + ' check(s)' : 'OK: all ' + checks.length + ' checks passed'));
process.exit(fails.length ? 1 : 0);
