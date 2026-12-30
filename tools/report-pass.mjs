/* بوابة «تقريري»: تزرع بيانات في مخزن التطبيق نفسه، تفتح الملف المبني، تدوس على
   شاشة التقرير وعلى زراري التصدير بفأرة حقيقية، وتقارن اللي ظهر بالأرقام اللي
   محسوبة من نفس البيانات — وتتأكد إن الصورة والـPDF اتكوّنوا فعلًا.
   التشغيل: node tools/report-pass.mjs [dist/AzharTeacher-offline.html] */
import { dirname, join, resolve } from 'node:path';
import { existsSync, readFileSync, readdirSync, mkdirSync, rmSync, statSync, renameSync } from 'node:fs';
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
const shotsDir = process.env.REPORT_SHOTS || '/tmp/report-shots';
const dlDir = process.env.REPORT_DOWNLOADS || '/tmp/report-downloads';

if (!existsSync(file)) { console.error('report-pass: missing ' + file + ' — run node bundle.mjs first'); process.exit(2); }
const stampPath = join(dirname(file), 'build.json');
if (existsSync(stampPath)) {
  const stamp = JSON.parse(readFileSync(stampPath, 'utf8'));
  const actual = createHash('sha256').update(readFileSync(file)).digest('hex');
  if (actual !== stamp.sha256) { console.error('report-pass: the built file is stale — rebuild first'); process.exit(2); }
}

const AR = '٠١٢٣٤٥٦٧٨٩';
const ar = (n) => String(n).replace(/[0-9]/g, (d) => AR[+d]);
const fails = [];
function check(name, cond, detail) {
  if (!cond) fails.push({ check: name, detail: detail == null ? null : String(detail) });
  console.log((cond ? '  ok   ' : '  FAIL ') + name + (cond || detail == null ? '' : ' — ' + detail));
}

/* ---------- البيانات المزروعة ---------- */
/* كل صف: [إزاحة اليوم عن النهارده, المادة, عدد الأسئلة, عدد الصح, ثواني السؤال] */
const FULL_DAYS = [
  { off: -13, rows: [['science', 10, 5, 42], ['math', 10, 8, 55]] },
  { off: -12, rows: [['math', 10, 8, 50], ['english', 8, 5, 38]] },
  { off: -11, rows: [['science', 10, 4, 44], ['fiqh', 5, 2, 60]] },
  { off: -10, rows: [['english', 7, 4, 40], ['arabic1', 2, 1, 58]] },
  { off: -9, rows: [['fiqh', 5, 3, 62], ['arabic1', 2, 1, 57]] },
  { off: -8, rows: [['arabic1', 2, 1, 59]] },
  { off: -6, rows: [['science', 8, 6, 41], ['english', 8, 5, 39]] },
  { off: -4, rows: [['science', 8, 5, 43], ['fiqh', 8, 4, 61], ['math', 9, 5, 52]] },
  { off: -2, rows: [['english', 7, 4, 37], ['math', 9, 5, 54]] },
  { off: -1, rows: [['science', 8, 6, 40]] },
  { off: 0, rows: [['social', 6, 2, 48]] }
];
const PARTIAL_DAYS = [
  { off: -2, rows: [['science', 6, 4, 45]] },
  { off: -1, rows: [['science', 6, 3, 45], ['math', 4, 2, 50]] },
  { off: 0, rows: [['math', 6, 3, 50]] }
];

function seedState(days, now) {
  const at = (off, minute) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + off, 16, 0, 0).getTime() + minute * 60000;
  const log = [];
  const sessions = [];
  let i = 0;
  days.forEach((d) => {
    let spent = 0;
    d.rows.forEach(([subject, n, ok, secs]) => {
      for (let k = 0; k < n; k++) {
        const when = new Date(at(d.off, spent));
        spent += 1;
        log.push({
          code: 'T-' + (++i), subjectId: subject, correct: k < ok,
          secs: secs, ms: secs * 1000, mode: 'practice', at: when.toISOString(),
          lessonId: subject + ':p:test', stars: k < ok ? 2 : 0, attemptNo: 1, sessionId: 's-' + d.off
        });
      }
    });
    const total = d.rows.reduce((a, r) => a + r[1], 0);
    sessions.push({
      id: 's-' + d.off, subjectId: d.rows[0][0], mode: 'practice',
      start: new Date(at(d.off, 0)).toISOString(),
      end: new Date(at(d.off, 0) + (total * 45 + 900) * 1000).toISOString(),
      abandoned: false, questionsPlanned: total, answered: total, checkin: null
    });
  });
  return {
    settings: { track: 'regular', madhhab: 'shafii' },
    progress: { slots: {}, quizzes: {}, opened: {}, sessions: sessions },
    log: log
  };
}

/* الأرقام المتوقعة، محسوبة من نفس الصفوف — مستقلة عن كود التقرير */
function expected(days, now) {
  const iso = (off) => { const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + off); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const today = iso(0), from = iso(-6), pTo = iso(-7), pFrom = iso(-13);
  const cur = { n: 0, ok: 0, days: new Set(), subjects: {} }, prev = { subjects: {} };
  const all = {};
  days.forEach((d) => {
    const day = iso(d.off);
    d.rows.forEach(([subject, n, ok]) => {
      const s = all[subject] = all[subject] || { lastOff: -999 };
      if (d.off > s.lastOff) s.lastOff = d.off;
      if (day >= from && day <= today) {
        cur.n += n; cur.ok += ok; cur.days.add(day);
        const c = cur.subjects[subject] = cur.subjects[subject] || { n: 0, ok: 0 };
        c.n += n; c.ok += ok;
      } else if (day >= pFrom && day <= pTo) {
        const p = prev.subjects[subject] = prev.subjects[subject] || { n: 0, ok: 0 };
        p.n += n; p.ok += ok;
      }
    });
  });
  const pct = (n, ok) => (n ? Math.round(ok / n * 100) : null);
  const per = {};
  Object.keys(all).forEach((id) => {
    const c = cur.subjects[id] || { n: 0, ok: 0 }, p = prev.subjects[id] || { n: 0, ok: 0 };
    per[id] = { n: c.n, acc: pct(c.n, c.ok), prevN: p.n, prevAcc: pct(p.n, p.ok), daysSince: -all[id].lastOff };
  });
  return {
    n: cur.n, ok: cur.ok, acc: pct(cur.n, cur.ok), days: cur.days.size, per: per
  };
}

mkdirSync(shotsDir, { recursive: true });
rmSync(dlDir, { recursive: true, force: true });
mkdirSync(dlDir, { recursive: true });

const browser = await puppeteer.launch(launchOpts);
const now = new Date();
const report = { file: file, scenarios: [], downloads: [] };

async function openScenario(name, state) {
  const dir = join(dlDir, name);
  mkdirSync(dir, { recursive: true });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 1000, deviceScaleFactor: 2 });
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e.message || e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  const client = await page.createCDPSession();
  const downloads = [];
  client.on('Browser.downloadWillBegin', (ev) => { downloads.push(ev.suggestedFilename || ''); });
  try { await client.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: dir, eventsEnabled: true }); }
  catch (e) { await client.send('Page.setDownloadBehavior', { behavior: 'allow', downloadPath: dir }); }

  await page.evaluateOnNewDocument((payload) => {
    try {
      if (payload) localStorage.setItem('azhar-teacher-v1', payload);
      else localStorage.removeItem('azhar-teacher-v1');
    } catch (e) {}
  }, state ? JSON.stringify(state) : null);
  await page.goto('file://' + file, { waitUntil: 'load' });
  await new Promise((r) => setTimeout(r, 900));
  /* شاشة الترحيب بتغطي الشاشة أول ما التطبيق يفتح: بنقفلها بدوسة حقيقية زي المستخدم */
  if (await page.$('.azh-splash')) {
    await page.mouse.click(720, 500);
    await page.waitForFunction(() => !document.querySelector('.azh-splash'), { timeout: 6000 }).catch(() => {});
  }
  await new Promise((r) => setTimeout(r, 300));
  return { page, errors, dir, downloads };
}

/* دوسة فأرة حقيقية على عنصر: نجيبه في وسط الشاشة الأول (قائمة التنقّل أطول من الشاشة) */
async function realClick(page, sel) {
  await page.waitForSelector(sel, { timeout: 8000 });
  await page.$eval(sel, (el) => el.scrollIntoView({ block: 'center', inline: 'center' }));
  await new Promise((r) => setTimeout(r, 150));
  const box = await page.$eval(sel, (el) => { const r = el.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
  await page.mouse.move(box.x, box.y);
  await page.mouse.click(box.x, box.y);
  return true;
}

async function clickNav(page, route) {
  await realClick(page, `.nav-item[data-route="${route}"]`);
  await new Promise((r) => setTimeout(r, 700));
}

/* أول ملف جديد يستقر في مجلد التنزيل بعد الدوسة. اسم الملف في الوضع الخفي بيتحوّل
   لـ"download"، فبنعتمد على البايتات نفسها مش على الامتداد. */
function filesIn(dir) { return existsSync(dir) ? readdirSync(dir) : []; }
async function waitNewFile(dir, before, ms = 20000) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    const fresh = filesIn(dir).filter((f) => !before.includes(f) && !f.endsWith('.crdownload'));
    if (fresh.length) {
      const p = join(dir, fresh[0]);
      const a = statSync(p).size;
      await new Promise((r) => setTimeout(r, 500));
      if (existsSync(p) && statSync(p).size === a && a > 0) return p;
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  return null;
}

/* ---------- ١. أسبوع كامل ببيانات ---------- */
{
  const state = seedState(FULL_DAYS, now);
  const exp = expected(FULL_DAYS, now);
  const { page, errors, dir, downloads } = await openScenario('full', state);
  await clickNav(page, 'weekreport');

  const title = await page.$eval('#page-title', (el) => el.textContent.trim());
  check('screen title is تقريري', title === 'تقريري', title);

  const stats = await page.evaluate(() => {
    const g = (k) => {
      const el = document.querySelector('[data-stat="' + k + '"]');
      return el ? { v: el.querySelector('b').textContent.trim(), sub: el.querySelector('small').textContent.trim() } : null;
    };
    return { q: g('questions'), a: g('accuracy'), m: g('minutes'), d: g('days') };
  });
  check('questions = ' + ar(exp.n), stats.q && stats.q.v === ar(exp.n), stats.q && stats.q.v);
  check('accuracy = ' + ar(exp.acc) + '٪', stats.a && stats.a.v === ar(exp.acc) + '٪', stats.a && stats.a.v);
  check('days studied = ' + ar(exp.days) + '/٧', stats.d && stats.d.v === ar(exp.days) + '/٧', stats.d && stats.d.v);
  check('time tile is filled', !!stats.m && stats.m.v.length > 1 && stats.m.v !== '—', stats.m && stats.m.v);

  const rows = await page.evaluate(() => {
    const out = {};
    document.querySelectorAll('[data-subject-row]').forEach((r) => {
      out[r.getAttribute('data-subject-row')] = {
        before: r.querySelector('.rp-before').textContent.trim(),
        after: r.querySelector('.rp-after').textContent.trim(),
        delta: r.querySelector('.rp-delta').textContent.trim()
      };
    });
    return out;
  });
  const sci = exp.per.science, math = exp.per.math;
  check('science row: قبل ' + ar(sci.prevAcc), rows.science && rows.science.before === 'قبل ' + ar(sci.prevAcc) + '٪', rows.science && rows.science.before);
  check('science row: بعد ' + ar(sci.acc), rows.science && rows.science.after === ar(sci.acc) + '٪', rows.science && rows.science.after);
  check('science row: delta +' + ar(sci.acc - sci.prevAcc), rows.science && rows.science.delta.indexOf(ar(sci.acc - sci.prevAcc)) >= 0, rows.science && rows.science.delta);
  check('math row: delta −' + ar(math.prevAcc - math.acc), rows.math && rows.math.delta.indexOf(ar(math.prevAcc - math.acc)) >= 0, rows.math && rows.math.delta);
  check('one line per subject with data', Object.keys(rows).length === Object.keys(exp.per).length, Object.keys(rows).length + ' vs ' + Object.keys(exp.per).length);

  const focus = await page.evaluate(() => Array.prototype.map.call(document.querySelectorAll('[data-focus]'), (e) => ({
    id: e.getAttribute('data-focus'), name: e.querySelector('.rp-focus-name').textContent.trim(), why: e.querySelector('.rp-focus-why').textContent.trim()
  })));
  check('needs-focus has exactly 3 items', focus.length === 3, focus.length);
  const names = focus.map((f) => f.name).join(' | ');
  check('focus names are by name (math + neglected arabic1 + weakest social)', /الرياضيات/.test(names) && /النحو والصرف/.test(names) && /الدراسات/.test(names), names);
  check('every focus item carries a reason', focus.every((f) => f.why && f.why.length > 6), JSON.stringify(focus.map((f) => f.why)));

  await page.screenshot({ path: join(shotsDir, 'report-full.png'), fullPage: true });

  /* تصدير الصورة بدوس حقيقي على الزرار */
  const beforePng = filesIn(dir);
  const pngClicked = await realClick(page, '#rp-png').catch(() => false);
  check('PNG button is on the screen', !!pngClicked);
  const png = pngClicked ? await waitNewFile(dir, beforePng) : null;
  check('PNG exported by clicking the button', !!png, png);
  if (png) {
    const buf = readFileSync(png);
    const isPng = buf[0] === 0x89 && buf.toString('latin1', 1, 4) === 'PNG';
    const w = isPng ? buf.readUInt32BE(16) : 0, h = isPng ? buf.readUInt32BE(20) : 0;
    check('PNG is a real image with size', isPng && w > 1000 && h > 1000, w + 'x' + h);
    /* الوضع الخفي بيسمّي كل تنزيل "download"، فالاسم اللي التطبيق طلبه بنقراه من حالته */
    const note = await page.evaluate(() => { const el = document.getElementById('rp-status'); return el ? el.textContent : ''; });
    check('the exported image carries a dated Arabic name', /تقريري-\d{4}-\d{2}-\d{2}\.png/.test(note), note);
    const dest = join(dir, 'report-image.png');
    try { rmSync(dest, { force: true }); } catch (e) {}
    renameSync(png, dest);
    report.downloads.push({ kind: 'png', path: dest, bytes: buf.length, width: w, height: h });
  }
  const pngState = await page.evaluate(() => { const el = document.getElementById('rp-status'); return el ? el.getAttribute('data-state') : null; });
  check('status says the image is done', pngState === 'done', pngState);

  /* تصدير PDF */
  const beforePdf = filesIn(dir);
  const pdfClicked = await realClick(page, '#rp-pdf').catch(() => false);
  check('PDF button is on the screen', !!pdfClicked);
  const pdf = pdfClicked ? await waitNewFile(dir, beforePdf) : null;
  check('PDF exported by clicking the button', !!pdf, pdf);
  if (pdf) {
    const buf = readFileSync(pdf);
    const head = buf.toString('latin1', 0, 8);
    const body = buf.toString('latin1');
    check('PDF header', head.startsWith('%PDF-1.'), head);
    check('PDF has one A4 page with the report image', body.includes('/MediaBox [0 0 595.28 841.89]') && body.includes('/DCTDecode'), 'no page/image');
    check('PDF has a valid trailer', body.includes('startxref') && body.trimEnd().endsWith('%%EOF'), 'no trailer');
    const note = await page.evaluate(() => { const el = document.getElementById('rp-status'); return el ? el.textContent : ''; });
    check('the exported PDF carries a dated Arabic name', /تقريري-\d{4}-\d{2}-\d{2}\.pdf/.test(note), note);
    const dest = join(dir, 'report.pdf');
    try { rmSync(dest, { force: true }); } catch (e) {}
    renameSync(pdf, dest);
    report.downloads.push({ kind: 'pdf', path: dest, bytes: buf.length });
  }
  check('no console errors on the report screen', errors.length === 0, errors.slice(0, 3).join(' / '));

  report.scenarios.push({ name: 'full', ok: errors.length === 0, stats, rows: Object.keys(rows).length, focus: focus.map((f) => f.name) });
  await page.close();
}

/* ---------- ٢. أسبوع مش كامل ---------- */
{
  const state = seedState(PARTIAL_DAYS, now);
  const { page, errors } = await openScenario('partial', state);
  await clickNav(page, 'weekreport');
  const note = await page.evaluate(() => { const n = document.querySelector('.rp-note'); return n ? n.textContent.trim() : ''; });
  check('partial week says so plainly', /مش كامل/.test(note), note.slice(0, 90));
  const hasStats = await page.evaluate(() => !!document.querySelector('[data-stat="questions"]'));
  check('partial week still shows the numbers it has', hasStats);
  await page.screenshot({ path: join(shotsDir, 'report-partial.png'), fullPage: true });
  check('no console errors (partial)', errors.length === 0, errors.slice(0, 3).join(' / '));
  report.scenarios.push({ name: 'partial', note: note.slice(0, 120) });
  await page.close();
}

/* ---------- ٣. مفيش بيانات خالص ---------- */
{
  const { page, errors } = await openScenario('empty', null);
  await clickNav(page, 'weekreport');
  const body = await page.evaluate(() => (document.getElementById('wr-root') || {}).innerHTML || '');
  const hard = await page.evaluate(() => { const n = document.querySelector('.rp-note.hard'); return n ? n.textContent.trim() : ''; });
  check('empty week says it plainly instead of an empty report', /مفيش تقرير/.test(hard), hard.slice(0, 90));
  const exportBtns = await page.evaluate(() => document.querySelectorAll('#rp-png,#rp-pdf').length);
  check('no export buttons on an empty week', exportBtns === 0, exportBtns);
  check('empty screen is not blank', body.length > 200, body.length);
  await page.screenshot({ path: join(shotsDir, 'report-empty.png'), fullPage: true });
  check('no console errors (empty)', errors.length === 0, errors.slice(0, 3).join(' / '));
  report.scenarios.push({ name: 'empty', note: hard.slice(0, 120) });
  await page.close();
}

await browser.close();
console.log(JSON.stringify({ report: report, failed: fails.length, fails: fails }, null, 1));
process.exit(fails.length ? 1 : 0);
