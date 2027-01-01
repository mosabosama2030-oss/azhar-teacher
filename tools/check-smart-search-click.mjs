/* بوابة التنقّل: بتثبت إن الضغط على النتيجة بيوصل للمكان الصح فعلًا،
   مش إن الرابط اتكوّن وخلاص. بتشتغل على الملف المبني (dist/AzharTeacher-offline.html)
   في كروم بلا واجهة، بتعمل كليك حقيقي، وبعدين تقرا اللي حصل في الشاشة:

   ١) نتيجة درس  → لازم شاشة الدرس تفتح، والسطر المطلوب يتلاقى ويتظلّل، والصفحة تنزل عليه.
   ٢) نتيجة سؤال → لازم الاختبار يفتح على نفس رقم السؤال اللي في الداتا.
   ٣) نتيجة قاموس (رمز/صيغة) → لازم درس العلوم يفتح على سطر العنصر.
   ٤) كلمة مكتوبة غلط بحرف واحد → لازم تطلّع نتيجة، والنتيجة دي تودّي مكانها.

   التشغيل: node tools/check-smart-search-click.mjs [dist/AzharTeacher-offline.html]
   محتاج google-chrome (أو CHROME=/path/to/chrome). لو مش موجود بيطبع SKIP و exit 0.
   */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const html = process.argv[2] ? process.argv[2] : join(root, 'dist', 'AzharTeacher-offline.html');
if (!existsSync(html)) {
  console.error('check-smart-search-click: الملف المبني مش موجود في ' + html + ' — شغّل node bundle.mjs الأول.');
  process.exit(2);
}
const chrome = process.env.CHROME || ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser']
  .find((c) => { try { execFileSync('which', [c], { stdio: 'ignore' }); return true; } catch (e) { return false; } });
if (!chrome) { console.log('SKIP: مفيش كروم على الجهاز.'); process.exit(0); }

const PROBE = `
<script>
(function () {
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function nz(x) { return String(x || '').replace(/\\s+/g, ' ').trim(); }
  function cards() { return Array.prototype.slice.call(document.querySelectorAll('#azss-out .azss-card[data-azss-go]')); }
  function pick(t) {
    for (var i = 0; i < cards().length; i++) {
      var raw = cards()[i].getAttribute('data-azss-go');
      var go; try { go = JSON.parse(raw); } catch (e) { continue; }
      if (go.t === t) return { el: cards()[i], go: go };
    }
    return null;
  }
  function search(q) { window.APP.state.searchQuery = q; window.APP.state.route = 'search'; window.APP.render(); }
  async function run() {
    var out = { steps: [] };
    try {
      /* ١) درس */
      search('امتى بتتكون الصخور الرسوبية؟');
      await sleep(250);
      var L = pick('lesson');
      if (L) {
        out.steps.push({ step: 'lesson', go: L.go });
        L.el.click();
        await sleep(900);
        var ov = document.getElementById('focus-overlay');
        var body = document.getElementById('focus-body');
        var flashed = body.querySelector('.azss-flash');
        var vis = false;
        if (flashed && body) {
          var r = flashed.getBoundingClientRect(), cr = body.getBoundingClientRect();
          vis = r.top >= cr.top - 6 && r.bottom <= cr.bottom + 6;
        }
        out.lesson = {
          opened: !!ov && !ov.hidden,
          title: nz(document.getElementById('focus-title').textContent).slice(0, 60),
          anchorFound: !!flashed,
          anchorText: flashed ? nz(flashed.textContent).slice(0, 70) : '',
          scrollTop: body ? body.scrollTop : -1,
          visible: vis
        };
        if (ov) { ov.hidden = true; }
        document.body.classList.remove('focusing');
        await sleep(150);
      } else { out.lesson = { opened: false, note: 'مفيش نتيجة درس' }; }

      /* ٢) سؤال */
      search('ناتج تفاعل الصوديوم مع الماء');
      await sleep(250);
      var Q = pick('quiz');
      if (Q) {
        out.steps.push({ step: 'quiz', go: Q.go });
        Q.el.click();
        await sleep(500);
        var qz = window.QUIZZES[Q.go.q];
        var shown = nz(document.getElementById('view').textContent);
        out.quiz = {
          route: window.APP.state.route,
          idx: window.APP.state.quiz ? window.APP.state.quiz.idx : -1,
          want: Q.go.i,
          questionTextInView: qz ? shown.indexOf(nz(qz.questions[Q.go.i].q).slice(0, 40)) >= 0 : false
        };
      } else { out.quiz = { route: '', note: 'مفيش نتيجة سؤال' }; }

      /* ٣) قاموس */
      search('رمز الصوديوم');
      await sleep(250);
      var D = pick('lesson');
      if (D) {
        out.steps.push({ step: 'dict', go: D.go });
        D.el.click();
        await sleep(900);
        var ov2 = document.getElementById('focus-overlay');
        var body2 = document.getElementById('focus-body');
        var fl2 = body2.querySelector('.azss-flash');
        out.dict = {
          opened: !!ov2 && !ov2.hidden,
          anchorFound: !!fl2,
          anchorText: fl2 ? nz(fl2.textContent).slice(0, 70) : ''
        };
        if (ov2) { ov2.hidden = true; }
        document.body.classList.remove('focusing');
        await sleep(150);
      } else { out.dict = { opened: false, note: 'مفيش نتيجة قاموس' }; }

      /* ٥) سطر جوه درس طويل: لازم ينزل عليه فعلاً */
      search('الظهار تعريفه وأركانه');
      await sleep(250);
      var DP = pick('lesson');
      if (DP) {
        DP.el.click();
        await sleep(900);
        var ov3 = document.getElementById('focus-overlay');
        var body3 = document.getElementById('focus-body');
        var fl3 = body3.querySelector('.azss-flash');
        var vis3 = false;
        if (fl3) {
          var r3 = fl3.getBoundingClientRect(), c3 = body3.getBoundingClientRect();
          vis3 = r3.top >= c3.top - 6 && r3.bottom <= c3.bottom + 6;
        }
        out.deep = { go: DP.go, scrollTop: body3.scrollTop, anchorFound: !!fl3, visible: vis3 };
        if (ov3) { ov3.hidden = true; }
        document.body.classList.remove('focusing');
        await sleep(150);
      } else { out.deep = { note: 'مفيش نتيجة' }; }

      /* ٦) نتيجة معادلة: لازم تفتح الدرس على سطر المعادلة */
      search('احتراق الماغنسيوم');
      await sleep(250);
      var EQ = null;
      for (var ei = 0; ei < cards().length; ei++) {
        var bd = cards()[ei].querySelector('.azss-badge');
        if (bd && nz(bd.textContent) === 'معادلة') { EQ = { el: cards()[ei], go: JSON.parse(cards()[ei].getAttribute('data-azss-go')) }; break; }
      }
      if (EQ) {
        EQ.el.click();
        await sleep(900);
        var ov4 = document.getElementById('focus-overlay');
        var body4 = document.getElementById('focus-body');
        var fl4 = body4.querySelector('.azss-flash');
        out.equation = { go: EQ.go, opened: !!ov4 && !ov4.hidden, anchorFound: !!fl4,
                         anchorText: fl4 ? nz(fl4.textContent).slice(0, 60) : '' };
        if (ov4) { ov4.hidden = true; }
        document.body.classList.remove('focusing');
        await sleep(150);
      } else { out.equation = { note: 'مفيش نتيجة معادلة' }; }

      /* ٤) كلمة بغلطة حرف واحد */
      search('الصوديم');
      await sleep(250);
      var T = cards()[0];
      out.typo = {
        results: cards().length,
        firstGo: T ? JSON.parse(T.getAttribute('data-azss-go')) : null,
        firstTitle: T ? nz(T.querySelector('.azss-title') ? T.querySelector('.azss-title').textContent : '').slice(0, 40) : ''
      };
    } catch (e) {
      out.error = String(e && e.message) + ' | ' + String(e && e.stack).slice(0, 200);
    }
    var pre = document.createElement('pre');
    pre.id = 'azss-probe';
    pre.textContent = JSON.stringify(out);
    document.body.appendChild(pre);
  }
  setTimeout(run, 1800);
})();
</script>`;

const src = readFileSync(html, 'utf8');
const out = join(tmpdir(), 'azhar-click-probe.html');
const at = src.lastIndexOf('</body>');
writeFileSync(out, at > 0 ? (src.slice(0, at) + PROBE + '\n' + src.slice(at)) : (src + PROBE), 'utf8');

let dom = '';
try {
  dom = execFileSync(chrome, ['--headless', '--disable-gpu', '--no-sandbox', '--hide-scrollbars',
    '--window-size=430,820', '--virtual-time-budget=20000', '--dump-dom', 'file://' + out],
    { maxBuffer: 64 * 1024 * 1024, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
} catch (e) {
  dom = (e.stdout || '') + '';
}
const m = dom.match(/<pre id="azss-probe">([\s\S]*?)<\/pre>/);
if (!m) { console.error('FAIL: البروب مارجعش نتيجة (الصفحة ما اشتغلتش زي المتوقع).'); process.exit(1); }
const res = JSON.parse(m[1].replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>'));
if (res.error) { console.error('FAIL: خطأ في الصفحة — ' + res.error); process.exit(1); }

let fails = 0;
function ok(cond, label, detail) {
  if (cond) { console.log('  ✓ ' + label); return; }
  fails++;
  console.log('  ✗ ' + label + (detail ? ' — ' + detail : ''));
}
console.log('== التنقّل بالضغط (كروم حقيقي) ==');
ok(res.lesson && res.lesson.opened, 'نتيجة درس: الضغط فتح شاشة الدرس', JSON.stringify(res.lesson));
ok(res.lesson && res.lesson.anchorFound, 'نتيجة درس: السطر المطلوب اتلاقى واتظلّل', res.lesson && res.lesson.anchorText);
ok(res.lesson && res.lesson.visible, 'نتيجة درس: السطر ظاهر على الشاشة بعد الضغط (scrollTop=' + (res.lesson && res.lesson.scrollTop) + ')', JSON.stringify(res.lesson && res.lesson.visible));
ok(res.quiz && res.quiz.route === 'quiz:' + (res.quiz && res.steps ? '' : '') || (res.quiz && res.quiz.route.indexOf('quiz:') === 0),
  'نتيجة سؤال: فتحت شاشة الاختبار', res.quiz && res.quiz.route);
ok(res.quiz && res.quiz.idx === res.quiz.want, 'نتيجة سؤال: وقفت على نفس رقم السؤال في الداتا (' + (res.quiz && res.quiz.want) + ')', res.quiz && ('idx=' + res.quiz.idx));
ok(res.quiz && res.quiz.questionTextInView, 'نتيجة سؤال: نص السؤال اللي ظاهر هو نفسه اللي في الداتا');
ok(res.dict && res.dict.opened, 'نتيجة قاموس: الضغط فتح الدرس اللي فيه القاموس', JSON.stringify(res.dict));
ok(res.dict && res.dict.anchorFound, 'نتيجة قاموس: نزل على سطر العنصر', res.dict && res.dict.anchorText);
ok(res.deep && res.deep.anchorFound, 'درس طويل: السطر المطلوب اتلاقى', JSON.stringify(res.deep && res.deep.anchorText));
ok(res.deep && res.deep.visible, 'درس طويل: السطر ظاهر على الشاشة', JSON.stringify(res.deep && res.deep.visible));
ok(res.deep && res.deep.scrollTop > 0, 'درس طويل: الصفحة نزلت فعلًا (scrollTop > 0)', JSON.stringify(res.deep && res.deep.scrollTop));
ok(res.equation && res.equation.opened, 'نتيجة معادلة: الضغط فتح الدرس', JSON.stringify(res.equation && res.equation.go));
ok(res.equation && res.equation.anchorFound, 'نتيجة معادلة: نزل على سطر المعادلة', res.equation && res.equation.anchorText);
ok(res.typo && res.typo.results > 0, 'كلمة بغلطة حرف واحد: رجّعت نتايج', JSON.stringify(res.typo && res.typo.results));
ok(res.typo && res.typo.firstGo && res.typo.firstGo.t, 'كلمة بغلطة حرف واحد: أول نتيجة معاها هدف تنقّل', JSON.stringify(res.typo && res.typo.firstGo));
console.log('');
if (fails) { console.error('FAIL: ' + fails + ' فحص تنقّل فشل.'); process.exit(1); }
console.log('OK: كل نوع نتيجة بيودّي مكانه بالضغط فعلًا.');
