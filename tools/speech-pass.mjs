/* بوابة القراءة الصوتية: بتفتح الملف المبني أوفلاين، وبتدوس على أزرار «اقرأ السؤال»
   و«اقرأ الإجابة» بنفسها، وبتسجّل اللي بيتطلب نطقه من محرك الكلام في الجهاز.
   السبب: زر بيبان وشكله سليم وبيعمل حاجة تانية (أو مفيش) — الفحص ده بيمسك ده.

   محرك الكلام الحقيقي مش موجود في كروم الهيدلس على لينكس، فبنحط بديل بيسجّل كل
   طلب نطق (النص، اللغة، الصوت، مستوى الصوت، السرعة) وبيردّ onend زي الجهاز.
   ده بيثبت إن التطبيق بيبعت النص الصح بالإعدادات الصح للصوت العربي.

   التشغيل: node tools/speech-pass.mjs [dist/AzharTeacher-offline.html] */
import { dirname, join, resolve } from 'node:path';
import { existsSync, readFileSync } from 'node:fs';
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

const stampPath = join(dirname(file), 'build.json');
if (!existsSync(stampPath)) {
  console.error('speech-pass: no dist/build.json — run node bundle.mjs first');
  process.exit(2);
}
const stamp = JSON.parse(readFileSync(stampPath, 'utf8'));
const actual = createHash('sha256').update(readFileSync(file)).digest('hex');
if (actual !== stamp.sha256) {
  console.error('speech-pass: the built file does not match build.json — it is stale, rebuild first');
  process.exit(2);
}

let failures = 0;
function ok(cond, label, extra) {
  if (cond) console.log('PASS  ' + label);
  else { failures++; console.log('FAIL  ' + label + (extra ? '  →  ' + extra : '')); }
}

/* البديل: محرك كلام عربي بيشتغل جوه الصفحة ويسجّل كل طلب */
const STUB = `
(function () {
  var voices = [
    { name: "Microsoft Hoda", lang: "ar-EG", voiceURI: "hoda-eg", localService: true, "default": true },
    { name: "Microsoft David", lang: "en-US", voiceURI: "david-us", localService: true, "default": false }
  ];
  window.__spoken = [];
  window.__cancels = 0;
  function U(text) { this.text = text; this.lang = ""; this.voice = null; this.volume = 1; this.rate = 1; this.pitch = 1; this.onend = null; this.onerror = null; }
  window.SpeechSynthesisUtterance = U;
  var listeners = {};
  var synth = {
    speaking: false, pending: false, paused: false,
    getVoices: function () { return voices; },
    speak: function (u) {
      window.__spoken.push({ text: u.text, lang: u.lang, voice: u.voice && u.voice.name, volume: u.volume, rate: u.rate });
      synth.speaking = true;
      setTimeout(function () { synth.speaking = false; if (u.onend) u.onend({}); }, 0);
    },
    cancel: function () { window.__cancels++; synth.speaking = false; },
    pause: function () {}, resume: function () {},
    addEventListener: function (k, f) { (listeners[k] = listeners[k] || []).push(f); },
    removeEventListener: function () {}
  };
  Object.defineProperty(window, 'speechSynthesis', { get: function () { return synth; }, configurable: true });
})();
`;

const browser = await puppeteer.launch(launchOpts);
const page = await browser.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(String((e.stack || e.message || e)).split('\n').slice(0, 2).join(' | ')));
page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
await page.evaluateOnNewDocument(STUB);
await page.setOfflineMode(true);
await page.goto('file://' + file, { waitUntil: 'load' });
await new Promise((r) => setTimeout(r, 1500));

const sp = (fn, ...a) => page.evaluate(fn, ...a);

/* 1) المحرك شايف الصوت العربي */
const diag = await sp(() => window.AZHAR_SPEECH.diagnose());
ok(!!diag && diag.supported, 'speech engine is present');
ok(diag.status === 'ok', 'an Arabic voice is detected', diag.status);
ok(diag.pickedLang === 'ar-EG', 'the Arabic (Egypt) voice is preferred', String(diag.pickedLang));

/* 2) شاشة الاختبار: زر قراءة السؤال بينطق نص السؤال بالظبط */
const quizId = await sp(() => Object.keys(window.QUIZZES || {})[0]);
await sp((id) => window.AZHAR_GOTO('quiz:' + id), quizId);
await new Promise((r) => setTimeout(r, 300));
const q = await sp(() => {
  var b = document.querySelector('#view [data-speak]');
  var h2 = document.querySelector('#view .card h2');
  return { hasBtn: !!b, label: b ? (b.getAttribute('data-label') || '') : '', question: h2 ? h2.textContent : '' };
});
ok(q.hasBtn, 'the quiz screen shows a read button');
ok(/اقرأ السؤال/.test(q.label), 'the button is labelled "اقرأ السؤال"', q.label);
await sp(() => { window.__spoken = []; document.querySelector('#view [data-speak]').click(); });
await new Promise((r) => setTimeout(r, 250));
let said = await sp(() => window.__spoken.slice());
ok(said.length > 0, 'clicking it sends text to the speech engine');
ok(said[0] && said[0].text.replace(/\s+/g, ' ').indexOf(q.question.slice(0, 25).replace(/\s+/g, ' ')) === 0,
  'the spoken text is the question itself', said[0] && said[0].text.slice(0, 60));
ok(said[0] && said[0].lang === 'ar-EG' && said[0].voice === 'Microsoft Hoda', 'it speaks with the Arabic voice', said[0] && said[0].lang + '/' + said[0].voice);
ok(said[0] && Math.abs(said[0].volume - 0.8) < 0.01, 'the default volume setting (80) reaches the engine', said[0] && String(said[0].volume));

/* 3) شاشة الإجابة: زر قراءة الإجابة بينطق الإجابة والشرح */
await sp(() => {
  var o = document.querySelector('#view [data-opt]');
  if (o) o.click();
});
await new Promise((r) => setTimeout(r, 400));
const ans = await sp(() => {
  var btns = [].slice.call(document.querySelectorAll('#view [data-speak]'));
  var a = btns.filter(function (b) { return /اقرأ الإجابة/.test(b.getAttribute('data-label') || ''); })[0];
  var card = document.querySelector('#view .card.tight strong');
  return { hasBtn: !!a, verdict: card ? card.textContent : '' };
});
ok(ans.hasBtn, 'the answer card shows a read-answer button');
await sp(() => {
  window.__spoken = [];
  var b = [].slice.call(document.querySelectorAll('#view [data-speak]'))
    .filter(function (x) { return /اقرأ الإجابة/.test(x.getAttribute('data-label') || ''); })[0];
  b.click();
});
await new Promise((r) => setTimeout(r, 300));
said = await sp(() => window.__spoken.slice());
const ansText = said.map((s) => s.text).join(' ');
ok(said.length > 0, 'clicking it speaks the answer');
ok(/إجابة صحيحة|الإجابة الصحيحة/.test(ansText), 'the spoken answer starts with the verdict', ansText.slice(0, 60));

/* 4) جلسة التدريب (نفس الأزرار على شاشة الجلسة) */
const sid = await sp(() => (window.SUBJECTS && window.SUBJECTS[0] && window.SUBJECTS[0].id) || 'fiqh');
await sp((s) => window.AZHAR_GOTO('practice:' + s), sid);
await new Promise((r) => setTimeout(r, 500));
const sess = await sp(() => {
  var b = document.querySelector('#view [data-speak]');
  return { hasBtn: !!b, route: (location.hash || '').slice(1) };
});
ok(sess.hasBtn, 'the practice session screen shows a read button', sess.route);

/* 5) إعدادات الصوت: المستوى والكتم بيتحفظوا مع التقدم وبيوصلوا للمحرك */
await sp(() => window.AZHAR_GOTO('settings'));
await new Promise((r) => setTimeout(r, 400));
const settings = await sp(() => {
  var card = document.querySelector('.azh-speak-card');
  var vol = document.querySelector('[data-set="volume"]');
  var mute = document.querySelector('[data-set="mute"]');
  var pick = document.querySelector('[data-voice-pick]');
  return {
    card: !!card, cardText: card ? card.textContent : '',
    volume: !!vol, mute: !!mute, picker: !!pick,
    pickOptions: pick ? pick.options.length : 0,
    rate: !!document.querySelector('[data-set="voiceRate"]')
  };
});
ok(settings.card, 'the settings screen shows the speech card');
ok(/القراءة جاهزة/.test(settings.cardText), 'the card reports the Arabic voice as ready', settings.cardText.slice(0, 80));
ok(settings.volume && settings.mute, 'volume and mute controls exist');
ok(settings.picker && settings.pickOptions >= 2, 'the Arabic voice picker lists the installed voices', String(settings.pickOptions));
ok(settings.rate, 'reading speed is a setting');

await sp(() => {
  var vol = document.querySelector('[data-set="volume"]');
  vol.value = '40';
  vol.dispatchEvent(new Event('change', { bubbles: true }));
});
await new Promise((r) => setTimeout(r, 300));
const stored = await sp(() => JSON.parse(localStorage.getItem('azhar-teacher-v1') || '{}').settings);
ok(stored && stored.volume === 40, 'the volume is saved with the progress', String(stored && stored.volume));

await sp(() => window.AZHAR_GOTO('quizzes'));
await new Promise((r) => setTimeout(r, 300));
await sp((id) => window.AZHAR_GOTO('quiz:' + id), quizId);
await new Promise((r) => setTimeout(r, 400));
await sp(() => { window.__spoken = []; document.querySelector('#view [data-speak]').click(); });
await new Promise((r) => setTimeout(r, 250));
said = await sp(() => window.__spoken.slice());
ok(said[0] && Math.abs(said[0].volume - 0.4) < 0.01, 'the new volume reaches the engine', said[0] && String(said[0].volume));

/* الكتم: مفيش نطق، وفيه رسالة بتقول ليه */
await sp(() => window.AZHAR_GOTO('settings'));
await new Promise((r) => setTimeout(r, 300));
await sp(() => document.querySelector('[data-set="mute"]').click());
await new Promise((r) => setTimeout(r, 300));
await sp(() => window.AZHAR_GOTO('quizzes'));
await new Promise((r) => setTimeout(r, 250));
await sp((id) => window.AZHAR_GOTO('quiz:' + id), quizId);
await new Promise((r) => setTimeout(r, 400));
const muted = await sp(() => {
  window.__spoken = [];
  document.querySelector('#view [data-speak]').click();
  return null;
});
await new Promise((r) => setTimeout(r, 250));
said = await sp(() => window.__spoken.slice());
const note = await sp(() => {
  var n = document.querySelector('.azh-speak-note');
  return n ? n.textContent : '';
});
ok(said.length === 0, 'muted: nothing is sent to the speech engine', String(said.length));
ok(/مكتوم/.test(note), 'muted: the screen says why it is silent', note.slice(0, 60));

/* 5ب) كل نوع صوت لوحده: مفتاح قراءة السؤال بيوقف القراءة، والمستوى بيتضرب في العام */
async function waitFor(sel) {
  for (let i = 0; i < 40; i++) {
    const has = await sp((x) => !!document.querySelector(x), sel);
    if (has) return true;
    await new Promise((r) => setTimeout(r, 100));
  }
  return false;
}
async function setNum(key, value) {
  await waitFor('[data-set="' + key + '"]');
  await sp((k, v) => {
    const el = document.querySelector('[data-set="' + k + '"]');
    el.value = String(v);
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }, key, value);
  await new Promise((r) => setTimeout(r, 150));
}
async function toggle(key) {
  await waitFor('[data-set="' + key + '"]');
  await sp((k) => document.querySelector('[data-set="' + k + '"]').click(), key);
  await new Promise((r) => setTimeout(r, 250));
}
async function settingsNow() {
  return sp(() => {
    const s = JSON.parse(localStorage.getItem('azhar-teacher-v1') || '{}').settings || {};
    return { mute: s.mute, volume: s.volume, audio: s.audio || {} };
  });
}

await sp(() => window.AZHAR_GOTO('settings'));
await waitFor('[data-set="mute"]');
let now = await settingsNow();
if (now.mute === true) await toggle('mute');            /* الكتم اتقفل في الاختبار اللي فات */
now = await settingsNow();
ok(now.mute !== true, 'mute can be switched back on from the settings screen', JSON.stringify(now.mute));

await setNum('volume', 50);
await setNum('audio.q.vol', 50);
now = await settingsNow();
ok(now.volume === 50 && now.audio.q && now.audio.q.vol === 50, 'master level and per-kind level are both saved', JSON.stringify(now));

const perKind = await sp(() => window.AZHAR_SPEECH.diagnose());
ok(Math.abs(perKind.volume - 0.25) < 0.01, 'kind level multiplies the master level (50% × 50% = 25%)', String(perKind.volume));
const kinds = await sp(() => document.querySelectorAll('[data-set^="audio."]').length);
ok(kinds === 10, 'every audio kind has its own on/off and level control', String(kinds));

await sp(() => window.AZHAR_GOTO('quizzes'));
await new Promise((r) => setTimeout(r, 250));
await sp((id) => window.AZHAR_GOTO('quiz:' + id), quizId);
await waitFor('#view [data-speak]');
await sp(() => { window.__spoken = []; document.querySelector('#view [data-speak]').click(); });
await new Promise((r) => setTimeout(r, 250));
said = await sp(() => window.__spoken.slice());
ok(said[0] && Math.abs(said[0].volume - 0.25) < 0.01, 'the combined level reaches the engine', said[0] && String(said[0].volume));

await sp(() => window.AZHAR_GOTO('settings'));
await waitFor('[data-set="audio.q.on"]');
await toggle('audio.q.on');
now = await settingsNow();
ok(now.audio.q && now.audio.q.on === false, 'the question reader can be switched off on its own', JSON.stringify(now.audio.q));
await sp(() => window.AZHAR_GOTO('quizzes'));
await new Promise((r) => setTimeout(r, 250));
await sp((id) => window.AZHAR_GOTO('quiz:' + id), quizId);
await waitFor('#view [data-speak]');
await sp(() => { window.__spoken = []; document.querySelector('#view [data-speak]').click(); });
await new Promise((r) => setTimeout(r, 250));
said = await sp(() => window.__spoken.slice());
const offNote = await sp(() => { const n = document.querySelector('.azh-speak-note'); return n ? n.textContent : ''; });
ok(said.length === 0, 'turning the question reader off silences it', String(said.length));
ok(/موقوفة/.test(offNote), 'and the screen says it is switched off', offNote.slice(0, 50));
ok((await sp(() => window.AZHAR_AUDIO.on('a'))) === true, 'the answer reader is unaffected by the question switch');
await sp(() => window.AZHAR_GOTO('settings'));
await waitFor('[data-set="audio.q.on"]');
await toggle('audio.q.on');

/* 5ج) زر «اختبر الصوت» جوه الإعدادات: بينطق وبيكتب تحت الزر الصوت والسرعة والمدة */
await sp(() => window.AZHAR_GOTO('settings'));
await waitFor('[data-speak-test]');
await sp(() => document.querySelector('[data-speak-test]').click());
await new Promise((r) => setTimeout(r, 600));
const testBox = await sp(() => {
  const b = document.querySelector('[data-speak-result]');
  return b ? { hidden: b.hasAttribute('hidden'), text: b.textContent } : null;
});
ok(!!testBox && testBox.hidden === false, 'the test button opens a result panel');
ok(!!testBox && /الصوت طلع/.test(testBox.text), 'the panel says the sound came out', testBox && testBox.text.slice(0, 60));
ok(!!testBox && /Microsoft Hoda/.test(testBox.text), 'the panel names the voice that spoke', testBox && testBox.text.slice(0, 80));
ok(!!testBox && /السرعة/.test(testBox.text) && /١٫٣×/.test(testBox.text), 'the panel shows the rate in Arabic digits', testBox && testBox.text.slice(0, 120));
ok(!!testBox && /ثانية/.test(testBox.text), 'the panel shows how long the sentence took', testBox && testBox.text.slice(0, 160));

/* 5د) نفس الزر لما الصوت مكتوم: بيقول السبب مش بيسكت بس */
await sp(() => window.AZHAR_GOTO('settings'));
await waitFor('[data-set="mute"]');
await toggle('mute');
await sp(() => window.AZHAR_GOTO('settings'));
await waitFor('[data-speak-test]');
await sp(() => document.querySelector('[data-speak-test]').click());
await new Promise((r) => setTimeout(r, 400));
const mutedBox = await sp(() => { const b = document.querySelector('[data-speak-result]'); return b ? b.textContent : ''; });
ok(/مكتومة/.test(mutedBox), 'muted: the panel says the sound is muted', mutedBox.slice(0, 60));
await sp(() => window.AZHAR_GOTO('settings'));
await waitFor('[data-set="mute"]');
await toggle('mute');

/* 6) الإعدادات بتفضل بعد قفل التطبيق وفتحه تاني (بتتحفظ مع التقدم) */
await page.reload({ waitUntil: 'load' });
await new Promise((r) => setTimeout(r, 1200));
const afterReload = await sp(() => {
  const s = JSON.parse(localStorage.getItem('azhar-teacher-v1') || '{}').settings || {};
  return { mute: s.mute, volume: s.volume, qVol: (s.audio && s.audio.q && s.audio.q.vol), qOn: (s.audio && s.audio.q && s.audio.q.on) };
});
ok(afterReload.volume === 50 && afterReload.qVol === 50 && afterReload.qOn !== false,
  'the master level and the per-kind level survive a restart', JSON.stringify(afterReload));

/* 7) النص الطويل بيتقسم زنطق كامل مش بيتقطع */
const chunks = await sp(() => window.AZHAR_SPEECH.chunkText(
  ('هذا نص طويل للاختبار. ').repeat(30)));
ok(chunks.length > 1, 'long text is split into several utterances', String(chunks.length));
ok(chunks.every((c) => c.length <= 170), 'no chunk is longer than the engine limit');

/* 8) مفيش أخطاء في الكونسول من الإضافة */
ok(errors.length === 0, 'no console errors', errors.slice(0, 2).join(' | '));

await browser.close();
console.log('\nspeech-pass: ' + (failures ? failures + ' check(s) failed' : 'all checks passed') + ' on the fresh build ' + stamp.sha256.slice(0, 12));
process.exit(failures ? 1 : 0);
