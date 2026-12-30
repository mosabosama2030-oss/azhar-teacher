/* بوابة المراجعة المتباعدة: بتفتح الملف المبني بلا شبكة وتدوس دوس حقيقي —
   تجاوب سؤال غلط، تقفل المتصفح (زي قفل التطبيق)، تفتحه تاني بنفس البروفايل،
   وتلاقي السؤال في «مراجعة النهاردة» بتاريخه.
   كمان بتتأكد من سلّم المواعيد: غلط → بكرة، صح أول → ٣ أيام، صح تاني → أسبوع، صح تالت → ٢١ يوم.
   التشغيل: node tools/review-pass.mjs [dist/AzharTeacher-offline.html] */
import { dirname, join, resolve } from 'node:path';
import { existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

let puppeteer;
try { puppeteer = (await import('puppeteer')).default; }
catch (e) { puppeteer = (await import('puppeteer-core')).default; }
const CHROME = process.env.CHROME_PATH || process.env.PUPPETEER_EXECUTABLE_PATH || '';

/* صور الشاشة تتحفظ في مجلد مؤقت: /downloads موجود في الساندبوكس بس، ومش موجود على رَنة GitHub */
const SHOTS = process.env.REVIEW_SHOTS || join(tmpdir(), 'azhar-review-shots');
mkdirSync(SHOTS, { recursive: true });

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const file = resolve(process.argv[2] || join(root, 'dist', 'AzharTeacher-offline.html'));

const stampPath = join(dirname(file), 'build.json');
if (!existsSync(stampPath)) {
  console.error('review-pass: no dist/build.json — run node bundle.mjs first');
  process.exit(2);
}
const stamp = JSON.parse(readFileSync(stampPath, 'utf8'));
const actual = createHash('sha256').update(readFileSync(file)).digest('hex');
if (actual !== stamp.sha256) {
  console.error('review-pass: the built file does not match build.json — it is stale, rebuild first');
  process.exit(2);
}

const profile = '/tmp/review-pass-profile';
rmSync(profile, { recursive: true, force: true });

const fails = [];
const ok = (cond, label, extra) => {
  if (cond) console.log('PASS  ' + label);
  else { console.log('FAIL  ' + label + (extra === undefined ? '' : ' — ' + JSON.stringify(extra))); fails.push(label); }
};

const launchOpts = () => {
  const o = {
    headless: 'new',
    userDataDir: profile,
    args: ['--no-sandbox', '--allow-file-access-from-files', '--mute-audio']
  };
  if (CHROME) o.executablePath = CHROME;
  return o;
};

const KEY = 'azhar-teacher-v1';
const store = (page) => page.evaluate((k) => {
  const raw = localStorage.getItem(k);
  return raw ? JSON.parse(raw) : null;
}, KEY);
const nav = async (page, route) => {
  await page.click('button.nav-item[data-route="' + route + '"]');
  await settle(page);
};
const settle = async (page) => {
  for (let i = 0; i < 40; i++) {
    const ready = await page.evaluate(() => {
      const v = document.getElementById('view');
      return !!(v && v.innerHTML.length > 60);
    });
    if (ready) return;
    await new Promise((r) => setTimeout(r, 100));
  }
};
const viewText = (page) => page.evaluate(() => document.getElementById('view').innerText);
/* شاشة الترحيب بتغطي الشاشة أول ٤ ثواني — تتقفل بدوسة حقيقية قبل أي دوس تاني */
const dismissSplash = async (page) => {
  const has = await page.evaluate(() => !!document.querySelector('.azh-splash'));
  if (!has) return;
  await page.mouse.click(720, 500);
  try { await page.waitForFunction(() => !document.querySelector('.azh-splash'), { timeout: 9000 }); }
  catch (e) { await page.evaluate(() => { const s = document.querySelector('.azh-splash'); if (s) s.click(); }); }
  await new Promise((r) => setTimeout(r, 250));
};
const ymd = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const plus = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return ymd(d); };

/* ---------- ١) أول تشغيل: الشاشة فاضية برسالة واضحة ---------- */
let browser = await puppeteer.launch(launchOpts());
let page = await browser.newPage();
await page.setViewport({ width: 1440, height: 950 });
await page.setOfflineMode(true);
await page.goto('file://' + file, { waitUntil: 'load' });
await settle(page);
await dismissSplash(page);
await nav(page, 'review');
let t = await viewText(page);
ok(/مفيش أسئلة داخلة المراجعة/.test(t), 'empty state is a clear message, not a blank screen', t.slice(0, 120));
await page.screenshot({ path: join(SHOTS, 'review-1-empty.png'), fullPage: false });

/* ---------- ٢) دوس حقيقي: إجابة غلط في اختبار ---------- */
await nav(page, 'quizzes');
const cards = await page.$$('[data-quiz]');
ok(cards.length > 0, 'the quizzes screen has banks to open', cards.length);
await cards[0].click();
await settle(page);

const target = await page.evaluate(() => {
  const s = window.APP.state.quiz;
  const q = window.QUIZZES[s.id].questions[s.idx];
  const wrong = q.options.map((_, i) => i).find((i) => i !== q.answer);
  return { code: s.id + ':q' + (s.idx + 1), wrong, text: q.q, subject: window.QUIZZES[s.id].subjectId };
});
await page.click('[data-opt="' + target.wrong + '"]');
await settle(page);

let s1 = await store(page);
const e1 = s1 && s1.progress && s1.progress.review && s1.progress.review[target.code];
ok(!!e1, 'a wrong answer enters the review table', e1 || Object.keys((s1 || {}).progress || {}));
ok(e1 && e1.last === 'wrong', 'last result is recorded as wrong', e1 && e1.last);
ok(e1 && e1.wrong === 1, 'wrong count is recorded', e1 && e1.wrong);
ok(e1 && e1.due === plus(1), 'a wrong answer comes back tomorrow', e1 && e1.due);

/* ---------- ٣) قفل التطبيق وفتحه تاني بنفس البروفايل ---------- */
await page.close();
await browser.close();
browser = await puppeteer.launch(launchOpts());
page = await browser.newPage();
await page.setViewport({ width: 1440, height: 950 });
await page.setOfflineMode(true);
await page.goto('file://' + file, { waitUntil: 'load' });
await settle(page);
await dismissSplash(page);

const s2 = await store(page);
const e2 = s2 && s2.progress && s2.progress.review && s2.progress.review[target.code];
ok(!!e2, 'the review table survives closing and reopening the app', e2 || null);
ok(await page.evaluate(() => !!window.AZHAR_REVIEW), 'the review module is loaded after a restart');

await nav(page, 'review');
t = await viewText(page);
ok(t.includes(target.text.slice(0, 40)), 'the wrong question is on the review screen after the restart', t.slice(0, 300));
ok(/مفيش أسئلة مستحقة النهاردة/.test(t), 'with nothing due the screen says so plainly', t.slice(0, 200));
ok(/بكرة/.test(t), 'the wrong question shows its next date (tomorrow)', t.slice(0, 300));
await page.screenshot({ path: join(SHOTS, 'review-2-tomorrow.png'), fullPage: false });

/* ---------- ٤) سؤال بقى مستحق النهاردة (اتجاوب صح قبل ٣ أيام) ---------- */
await page.evaluate((code) => {
  const R = window.AZHAR_REVIEW;
  const m = window.APP.state.progress.review;
  delete m[code];
  /* سؤال اتجاوب غلط امبارح → مستحق النهاردة، ولسه في أول درجة من السلّم */
  R.touch(code, false, R.addDays(R.today(), -1));
  window.APP.save();
}, target.code);
await page.reload({ waitUntil: 'load' });
await settle(page);
await dismissSplash(page);

const badge = await page.evaluate(() => {
  const el = document.getElementById('review-nav-count');
  return el ? { text: el.textContent, hidden: el.hidden } : null;
});
ok(badge && !badge.hidden && badge.text === '١', 'the nav badge shows one question due', badge);

await nav(page, 'review');
t = await viewText(page);
ok(/مستحق النهاردة/.test(t), 'the due line is on the screen', t.slice(0, 200));
ok(t.includes(target.text.slice(0, 40)), 'the due question is listed', t.slice(0, 300));
await page.screenshot({ path: join(SHOTS, 'review-3-due.png'), fullPage: false });

/* ---------- ٥) المراجعة نفسها: إجابة صح من الشاشة ---------- */
await page.click('[data-review-start]');
await settle(page);
const asked = await viewText(page);
ok(asked.includes(target.text.slice(0, 40)), 'the review session opens on the due question', asked.slice(0, 160));
await page.screenshot({ path: join(SHOTS, 'review-4-question.png'), fullPage: false });

const right = await page.evaluate((code) => {
  const it = window.ITEMS[code];
  return it.answer;
}, target.code);
await page.click('[data-ropt="' + right + '"]');
await settle(page);
const after = await store(page);
const e3 = after.progress.review[target.code];
ok(e3 && e3.last === 'right', 'a correct review answer is recorded', e3 && e3.last);
ok(e3 && e3.due === plus(3), 'a first correct answer comes back after 3 days', e3 && e3.due);
const fb = await viewText(page);
ok(/إجابة صحيحة/.test(fb), 'the review screen shows the result before moving on', fb.slice(0, 160));

await page.click('[data-review-next]');
await settle(page);
const done = await viewText(page);
ok(/خلصت مراجعة النهاردة|مفيش أسئلة مستحقة/.test(done), 'when nothing is left the screen says so instead of going blank', done.slice(0, 160));
await page.screenshot({ path: join(SHOTS, 'review-5-done.png'), fullPage: false });

/* ---------- ٦) سلّم المواعيد على نفس الكود ---------- */
const ladder = await page.evaluate((code) => {
  const R = window.AZHAR_REVIEW;
  const out = {};
  const m = window.APP.state.progress.review;
  delete m[code];
  R.touch(code, true);  out.c1 = m[code].due;
  R.touch(code, true);  out.c2 = m[code].due;
  R.touch(code, true);  out.c3 = m[code].due;
  out.wrongCount = m[code].wrong;
  R.touch(code, false); out.w = m[code].due;
  out.wrongCountAfter = m[code].wrong;
  out.stage = m[code].stage;
  window.APP.save();
  return out;
}, target.code);
ok(ladder.c1 === plus(3), 'correct #1 → 3 days', ladder.c1);
ok(ladder.c2 === plus(7), 'correct #2 → 7 days', ladder.c2);
ok(ladder.c3 === plus(21), 'correct #3 → 21 days', ladder.c3);
ok(ladder.w === plus(1), 'a wrong answer at any stage goes back to tomorrow', ladder.w);
ok(ladder.wrongCountAfter === 1 && ladder.stage === 0, 'a wrong answer counts and resets the ladder', ladder);

/* ---------- ٧) السؤال الغلط مش بيتكرر النهاردة بعد ما اتراجع ---------- */
const today = await page.evaluate(() => window.AZHAR_REVIEW.due().map((x) => x.code));
ok(!today.includes(target.code), 'an answered question leaves today\'s queue', today.slice(0, 5));

await browser.close();

if (fails.length) {
  console.error('\nreview-pass: ' + fails.length + ' check(s) failed');
  process.exit(1);
}
console.log('\nreview-pass: all checks passed on the fresh build ' + stamp.sha256.slice(0, 12));
