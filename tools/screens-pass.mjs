/* فحص الشاشات: يفتح الملف المبني بلا شبكة، ويدوس على كل زرار تنقّل من كل مكان،
   في الاتجاهين، ويسجل أي خطأ في الكونسول أو أي شاشة فاضية.
   التشغيل: node tools/screens-pass.mjs [dist/AzharTeacher-offline.html] */
import { dirname, join, resolve } from 'node:path';
import { existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

/* puppeteer الكامل في CI (بينزّل كروم مع نفسه)، أو puppeteer-core مع CHROME_PATH محليًا */
let puppeteer;
try { puppeteer = (await import('puppeteer')).default; }
catch (e) { puppeteer = (await import('puppeteer-core')).default; }
/* في CI بنسيب puppeteer يستخدم الكروم اللي نزّله بنفسه؛ محليًا بنحدد المسار */
const CHROME = process.env.CHROME_PATH || process.env.PUPPETEER_EXECUTABLE_PATH || '';
const launchOpts = { headless: 'new', args: ['--no-sandbox', '--allow-file-access-from-files', '--mute-audio'] };
if (CHROME) launchOpts.executablePath = CHROME;

const root = dirname(dirname(fileURLToPath(import.meta.url)));
/* مسار مطلق دايمًا: file:// بمسار نسبي مش URL صالح */
const file = resolve(process.argv[2] || join(root, 'dist', 'AzharTeacher-offline.html'));

/* الفحص لازم يكون على الملف اللي البناء لسه كاتبه، مش على نسخة قديمة سايبة في dist */
const stampPath = join(dirname(file), 'build.json');
if (!existsSync(stampPath)) {
  console.error('screens-pass: no dist/build.json — run node bundle.mjs first');
  process.exit(2);
}
const stamp = JSON.parse(readFileSync(stampPath, 'utf8'));
const actual = createHash('sha256').update(readFileSync(file)).digest('hex');
if (actual !== stamp.sha256) {
  console.error('screens-pass: the built file does not match build.json — it is stale, rebuild first');
  process.exit(2);
}
console.log('screens-pass: checking the fresh build', stamp.sha256.slice(0, 12), stamp.bytes, 'bytes');

const browser = await puppeteer.launch(launchOpts);
const page = await browser.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push({ where: current, err: String((e.stack || e.message || e)).split('\n').slice(0, 2).join(' | ') }));
page.on('console', (m) => { if (m.type() === 'error') errors.push({ where: current, err: 'console: ' + m.text() }); });
let current = 'load';
await page.setOfflineMode(true);
await page.goto('file://' + file, { waitUntil: 'load' });
await new Promise((r) => setTimeout(r, 2000));

const navs = await page.evaluate(() => Array.prototype.map.call(
  document.querySelectorAll('.nav-item'), (b) => b.textContent.trim()));

const results = [];
async function visit(from, to, label) {
  current = label;
  const before = errors.length;
  await page.evaluate((text) => {
    const b = Array.prototype.find.call(document.querySelectorAll('.nav-item'), (x) => x.textContent.trim() === text);
    if (b) b.click();
  }, to);
  /* انتظر لحد ما الشاشة ترسم فعلًا بدل مدة ثابتة */
  for (let i = 0; i < 20; i++) {
    const ready = await page.evaluate(() => {
      const v = document.querySelector('#view');
      return !!(v && v.innerHTML.length > 50);
    });
    if (ready) break;
    await new Promise((r) => setTimeout(r, 150));
  }
  const state = await page.evaluate(() => {
    const v = document.querySelector('#view');
    return { len: v ? v.innerHTML.length : -1, title: (document.getElementById('page-title') || {}).textContent || '' };
  });
  results.push({ from, to, len: state.len, newErrors: errors.length - before });
}

for (const a of navs) for (const b of navs) if (a !== b) await visit(a, b, a + ' -> ' + b);

/* كل اختبار: افتحه وامشي على أول ٣ أسئلة — ده اللي بيمسك سؤال مقالي بلا خيارات */
const quizIds = await page.evaluate(() => Object.keys(window.QUIZZES || {}));
for (const id of quizIds) {
  current = 'quiz:' + id;
  const before = errors.length;
  await page.evaluate((qid) => { window.AZHAR_GOTO('quiz:' + qid); }, id);
  await new Promise((r) => setTimeout(r, 200));
  for (let i = 0; i < 3; i++) {
    await page.evaluate(() => { const n = document.querySelector('[data-next]'); if (n) n.click(); });
    await new Promise((r) => setTimeout(r, 120));
  }
  const len = await page.evaluate(() => (document.querySelector('#view') || {}).innerHTML ? document.querySelector('#view').innerHTML.length : -1);
  results.push({ from: 'quiz-list', to: 'quiz:' + id, len, newErrors: errors.length - before });
}

const bad = results.filter((r) => r.newErrors > 0 || r.len < 50);
console.log(JSON.stringify({ screens: navs.length, transitions: results.length, broken: bad.length, bad, errors }, null, 1));
await browser.close();
process.exit(bad.length ? 1 : 0);
