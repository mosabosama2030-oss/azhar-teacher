/* فحص المُسطِّر نفسه، مش الريبو.
   الاستخدام:
     node verify-installer.mjs <installer.exe>     يفتح الـNSIS ويطلّع الـasar ويتأكد من كل حاجة
     node verify-installer.mjs --dir <asarDir>     يفحص مجلد asar مستخرج مسبقًا
   بيفشل لو أي سكريبت في index.html مش موجود جوه الحزمة، أو أي بنك ناقص، أو
   الخطوط/الصوت ناقصة، أو البرنامج ما اتنقلش من أول شاشة. */
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, basename, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer';

const args = process.argv.slice(2);
const isDirMode = args[0] === '--dir';
const target = isDirMode ? args[1] : args[0];
const repoIdx = args.indexOf('--repo');
const repoDir = repoIdx >= 0 ? args[repoIdx + 1] : null;
if (!target) { console.error('usage: node verify-installer.mjs <installer.exe> | --dir <asarDir>'); process.exit(2); }

const work = '/tmp/verify-installer';
const fail = (m) => { console.error('FAIL: ' + m); process.exitCode = 1; };

/* ---------- 1) فك الـinstaller لاستخراج app.asar ---------- */
let asarPath = null, exeSize = 0, asarSize = 0;
if (!isDirMode) {
  if (!existsSync(target)) { console.error('FAIL: no such file ' + target); process.exit(2); }
  exeSize = statSync(target).size;
  const head = readFileSync(target, { encoding: 'binary', flag: 'r' }).slice(0, 2);
  const magic = readFileSync(target).subarray(0, 2).toString('latin1');
  if (magic !== 'MZ') fail('the file is not a Windows executable (no MZ header)');
  rmSync(work, { recursive: true, force: true });
  mkdirSync(work, { recursive: true });
  try { execFileSync('7z', ['x', '-y', target, '-o' + work + '/nsis'], { stdio: 'ignore' }); }
  catch (e) { fail('7z could not open the installer'); }
  const find = (dir, name) => {
    for (const f of readdirSync(dir)) {
      const p = join(dir, f);
      if (statSync(p).isDirectory()) { const r = find(p, name); if (r) return r; }
      else if (f === name) return p;
    }
    return null;
  };
  const inner = find(work + '/nsis', 'app-32.7z') || find(work + '/nsis', 'app-64.7z');
  if (!inner) { fail('no app-*.7z inside the installer'); }
  else {
    try { execFileSync('7z', ['x', '-y', inner, '-o' + work + '/app'], { stdio: 'ignore' }); }
    catch (e) { fail('7z could not open ' + basename(inner)); }
    asarPath = work + '/app/resources/app.asar';
    if (!existsSync(asarPath)) fail('no resources/app.asar inside the package');
    else asarSize = statSync(asarPath).size;
  }
}

/* ---------- 2) استخراج الـasar (بأداة asar الرسمية، مش بفك يدوي) ---------- */
const outDir = isDirMode ? resolve(target) : work + '/asar';
if (!isDirMode && asarPath) {
  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(outDir, { recursive: true });
  execFileSync(process.execPath, [fileURLToPath(new URL('./node_modules/@electron/asar/bin/asar.mjs', import.meta.url)), 'extract', asarPath, outDir], { stdio: 'ignore' });
}

const files = [];
(function collect(dir, prefix) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) collect(p, prefix ? prefix + '/' + f : f);
    else files.push(prefix ? prefix + '/' + f : f);
  }
})(outDir, '');

/* ---------- 3) كل سكريبت في index.html لازم يكون جوه الحزمة ---------- */
const html = readFileSync(join(outDir, 'index.html'), 'utf8');
const srcs = [...html.matchAll(/<script[^>]+src="([^"]+)"/g)].map((m) => m[1].replace(/^\.\//, ''));
const missingScripts = srcs.filter((s) => !files.includes(s));
const bankSrcs = srcs.filter((s) => /^data-bank-[a-z0-9-]+\.js$/.test(s));

/* ---------- 4) البنوك والخطوط والصوت ---------- */
const fonts = files.filter((f) => /^assets\/fonts\/[^/]+\.woff2?$/.test(f));
const voice = files.filter((f) => /^assets\/voice\/[^/]+\.mp3$/.test(f));

console.log('files inside the package: ' + files.length);
if (!isDirMode) console.log('installer bytes: ' + exeSize + ' | app.asar bytes: ' + asarSize);
console.log('scripts referenced by index.html: ' + srcs.length + ' | bank scripts: ' + bankSrcs.length);
console.log('fonts: ' + fonts.length + ' | voice clips: ' + voice.length);
if (missingScripts.length) fail('scripts referenced but NOT in the package: ' + missingScripts.join(', '));
else console.log('every script index.html asks for is inside the package');
const MIN_BANKS = 107; /* آخر رقم معروف. الشرط اتجاه: النقص هو اللي بيفشل، مش الرقم. */
if (bankSrcs.length < MIN_BANKS) fail('expected at least ' + MIN_BANKS + ' bank scripts in index.html, found ' + bankSrcs.length);
if (!fonts.length) fail('no fonts packaged');
if (!voice.length) fail('no voice clips packaged');

/* ---------- 4ب) كل مدخل في build.files لازم يطابق ملفات موجودة فعلًا في الحزمة ---------- */
let buildFiles = null;
const repoPkg = join(repoDir || process.cwd(), 'package.json');
try {
  const p = JSON.parse(readFileSync(repoPkg, 'utf8'));
  if (p.build && Array.isArray(p.build.files)) buildFiles = p.build.files;
} catch (e) { /* no package.json there, or not JSON */ }
if (!buildFiles) console.log('build.files: SKIPPED - no package.json with build.files in ' + (repoDir || process.cwd()) + ' (the package inside the asar carries no build config; pass --repo <repoDir> to check it)');
const fileSet = new Set(files);
const globToRe = (p) => new RegExp('^' + p.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*\*/g, '\u0000').replace(/\*/g, '[^/]*').replace(/\u0000/g, '.*') + '$');
const emptyEntries = [], missingEntries = [];
for (const pat of (buildFiles || [])) {
  const re = globToRe(pat);
  const matched = files.filter((f) => re.test(f));
  if (!matched.length) emptyEntries.push(pat);
  if (!pat.includes('*') && !fileSet.has(pat)) missingEntries.push(pat);
}
console.log('build.files entries: ' + (buildFiles ? buildFiles.length : 'skipped') + ' | entries that select nothing: ' + emptyEntries.length);
if (emptyEntries.length) fail('build.files entries that select nothing inside the package: ' + emptyEntries.join(', '));
if (missingEntries.length) fail('build.files names files that are not in the package: ' + missingEntries.join(', '));

/* ---------- 5) البرنامج بيفتح ويتنقّل؟ ---------- */
const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox', '--allow-file-access-from-files', '--mute-audio'] });
const page = await browser.newPage();
await page.setOfflineMode(true);
const failed = [], errors = [];
page.on('requestfailed', (r) => failed.push(r.url().split('/').pop()));
page.on('pageerror', (e) => errors.push(String(e.message).slice(0, 140)));
await page.goto('file://' + join(outDir, 'index.html'), { waitUntil: 'load' });
await new Promise((r) => setTimeout(r, 2000));
if (failed.length) fail('files the app asked for and did not find: ' + failed.join(', '));
if (errors.length) fail('javascript errors on load: ' + errors.slice(0, 4).join(' | '));

const counts = await page.evaluate(() => {
  const Q = window.QUIZZES || {};
  const by = {}; let total = 0;
  for (const k of Object.keys(Q)) { const n = (Q[k].questions || []).length; const sid = Q[k].subjectId || k; by[sid] = (by[sid] || 0) + n; total += n; }
  return { by, total, subjects: Object.keys(Q).length, screens: typeof window.AZHAR_SCREENS };
});
console.log('AZHAR_SCREENS: ' + counts.screens + ' | subjects: ' + counts.subjects + ' | questions rendered: ' + counts.total);
console.log('per subject: ' + JSON.stringify(counts.by));
if (counts.screens !== 'object') fail('the screens module did not load (window.AZHAR_SCREENS is ' + counts.screens + ')');
if (counts.subjects < 13) fail('expected 13 subjects, got ' + counts.subjects);

/* ---------- 6) الدوس على كل الشاشات: نماذج ← رجوع ← اختبارات، ولفة على العشر ---------- */
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const pageErrors = [], consoleErrors = [];
page.on('pageerror', (e) => pageErrors.push(String(e.message).slice(0, 160)));
page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text().slice(0, 160)); });

const viewSig = () => page.evaluate(() => {
  const v = document.querySelector('#view');
  if (!v) return 'no-view';
  const t = (v.innerText || '').replace(/\s+/g, ' ').trim();
  return t.length + '|' + t.slice(0, 40);
});
const clickSel = async (sel) => {
  const ok = await page.evaluate((x) => { const el = document.querySelector(x); if (!el) return false; el.click(); return true; }, sel);
  await sleep(320);
  return ok;
};
const steps = [];
const visit = async (label, sel) => {
  const before = pageErrors.length + consoleErrors.length;
  const ok = await clickSel(sel);
  const sig = ok ? await viewSig() : 'MISSING';
  const errs = pageErrors.length + consoleErrors.length - before;
  steps.push({ label, ok, sig, errs });
  return { ok, sig, errs };
};

const routes = await page.evaluate(() => [...document.querySelectorAll('[data-route]')].map((e) => e.getAttribute('data-route')).filter((v, i, a) => a.indexOf(v) === i));
/* اللفة الأولى: كل زر تنقّل في الشريط */
for (const r of routes) await visit('route:' + r, `[data-route="${r}"]`);
/* السيناريو اللي بيكسره العيب المعروف: نماذج ← رجوع ← اختبارات */
await visit('papers', '[data-ext-route="papers"]');
await visit('papers->home (رجوع)', '[data-route="home"]');
await visit('quizzes after papers', '[data-route="quizzes"]');
/* جوه النماذج: افتح نموذج، ارجع، وبعدين الاختبارات */
await visit('papers again', '[data-ext-route="papers"]');
const paperOpen = await page.evaluate(() => {
  const v = document.querySelector('#view');
  const b = v && v.querySelector('[data-xgo*="paper:"]');
  if (b) { b.click(); return b.getAttribute('data-xgo'); }
  return null;
});
await sleep(400);
steps.push({ label: 'open a paper', ok: !!paperOpen, sig: paperOpen ? await viewSig() : 'MISSING', errs: 0 });
const backBtn = await page.evaluate(() => {
  const v = document.querySelector('#view');
  const b = v && v.querySelector('[data-xgo="papers"]');
  if (b) { b.click(); return true; } return false;
});
await sleep(400);
steps.push({ label: 'back from paper', ok: backBtn, sig: await viewSig(), errs: 0 });
await visit('quizzes after paper', '[data-route="quizzes"]');
/* اللفة التانية على كل الشاشات بالعكس */
for (const r of [...routes].reverse()) await visit('again:' + r, `[data-route="${r}"]`);

const sigs = new Set(steps.filter((s) => s.ok && s.sig !== 'MISSING').map((s) => s.sig));
const missing = steps.filter((s) => !s.ok).map((s) => s.label);
const stepErrs = steps.filter((s) => s.errs > 0).map((s) => s.label + '(' + s.errs + ')');
console.log('screens clicked: ' + steps.length + ' | distinct screens rendered: ' + sigs.size);
if (missing.length) fail('buttons that were not on the page: ' + missing.join(', '));
if (stepErrs.length) fail('screens that threw while navigating: ' + stepErrs.join(', '));
if (sigs.size < 10) fail('only ' + sigs.size + ' distinct screens rendered for ' + steps.length + ' clicks');
if (pageErrors.length) fail('uncaught errors during the click-through: ' + pageErrors.slice(0, 5).join(' | '));
const typeErrs = consoleErrors.filter((t) => /TypeError/i.test(t));
if (typeErrs.length) fail('TypeError in the console: ' + typeErrs.slice(0, 3).join(' | '));
else console.log('console errors during the click-through: ' + consoleErrors.length + ' (no TypeError)');

/* ---------- 7) الإجابات: كل سؤال مرسوم، والإجابة الصح بتتقري صح في الامتحان ---------- */
const bank = await page.evaluate(() => {
  const Q = window.QUIZZES || {};
  let total = 0, withOpts = 0, essay = 0, badIdx = [], emptyOpt = 0;
  for (const k of Object.keys(Q)) essay += (Q[k].essays || []).length;
  for (const k of Object.keys(Q)) for (const q of (Q[k].questions || [])) {
    total++;
    const o = q.options || [];
    if (!o.length) continue;
    withOpts++;
    if (!(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < o.length)) badIdx.push(k + ':' + (q.id || '?'));
    if (o.some((x) => !String(x || '').trim())) emptyOpt++;
  }
  return { total, withOpts, essay, sum: total + essay, bad: badIdx.slice(0, 6), badCount: badIdx.length, emptyOpt };
});
console.log('questions: ' + bank.total + ' multiple-choice + ' + bank.essay + ' essay = ' + bank.sum + ' | bad answer index: ' + bank.badCount + ' | blank options: ' + bank.emptyOpt);
const MIN_QUESTIONS = 3109; /* آخر رقم معروف. الشرط اتجاه: النقص هو اللي بيفشل. */
if (bank.sum < MIN_QUESTIONS) fail('expected at least ' + MIN_QUESTIONS + ' questions in the installed copy, got ' + bank.sum);
if (bank.badCount) fail('answer index outside the options: ' + bank.bad.join(', '));
if (bank.emptyOpt) fail(bank.emptyOpt + ' questions have a blank option');

/* دوس على الإجابة الصح في امتحان حقيقي: لازم يقول «إجابة صحيحة» */
const quizIds = await page.evaluate(() => {
  const Q = window.QUIZZES || {};
  return Object.keys(Q).filter((k) => (Q[k].questions || []).some((q) => (q.options || []).length)).slice(0, 4);
});
let correctClicks = 0, wrongFeedback = 0, asked = 0;
for (const qid of quizIds) {
  await page.evaluate((id) => { location.hash = ''; const el = document.querySelector('[data-route="quizzes"]'); if (el) el.click(); }, qid);
  await sleep(300);
  const opened = await clickSel(`[data-quiz="${qid}"]`);
  if (!opened) continue;
  for (let n = 0; n < 3; n++) {
    const ans = await page.evaluate((id) => {
      const Q = window.QUIZZES[id];
      const st = window.APP && window.APP.state;
      const idx = st && st.quiz ? st.quiz.idx : 0;
      const q = Q.questions[idx];
      return q && (q.options || []).length ? idx + ':' + q.answer : null;
    }, qid);
    if (!ans) break;
    const [idx, a] = ans.split(':');
    const clicked = await clickSel(`[data-opt="${a}"]`);
    if (!clicked) break;
    asked++;
    const said = await page.evaluate(() => {
      const v = document.querySelector('#view');
      return v ? { ok: v.innerText.includes('إجابة صحيحة'), next: !!v.querySelector('[data-next]') } : { ok: false, next: false };
    });
    if (said.ok && said.next) correctClicks++; else wrongFeedback++;
    const advanced = await clickSel('[data-next="1"]');
    const moved = await page.evaluate((prev) => { const st = window.APP && window.APP.state; return !!(st && st.quiz && st.quiz.idx > +prev); }, idx);
    if (!advanced || !moved) { if (!moved) wrongFeedback++; break; }
  }
}
console.log('exam answers clicked: ' + asked + ' | scored correct: ' + correctClicks + ' | marked wrong: ' + wrongFeedback);
if (asked < 6) fail('could not open a quiz and answer questions (only ' + asked + ' clicked)');
if (wrongFeedback) fail(wrongFeedback + ' answers that the data says are correct were marked wrong in the exam');

await browser.close();
console.log(process.exitCode ? '\nRESULT: FAILED' : '\nRESULT: the installer passes every check');
