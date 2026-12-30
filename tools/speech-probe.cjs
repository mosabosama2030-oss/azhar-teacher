/* speech-probe.cjs — قياس حقيقي لصوت القراءة على ويندوز (بيشتغل جوه إلكترون، مش في المتصفح)
   ------------------------------------------------------------------------------------
   الغرض: نشوف بعين ودن إيه اللي بيحصل في التطبيق المثبّت:
     1. هل كروم/إلكترون بيشوف صوت عربي مثبّت على ويندوز؟
     2. بياخد كام ثانية يقرأ سؤال حقيقي، وكام يقرأ إجابة، عند كل سرعة؟
     3. هل الضغط على زر «اقرأ السؤال» بينطق فعلًا (onstart) وبيكمّل (onend)؟
   التشغيل: npx electron tools/speech-probe.cjs [dist/AzharTeacher-offline.html]
   الناتج: سطر PROBE_JSON فيه كل الأرقام + صور الشاشة في /tmp/azhar-speech-probe */

const electron = require("electron");
const app = electron.app;
const BrowserWindow = electron.BrowserWindow;
const path = require("path");
const fs = require("fs");
const os = require("os");

const outDir = path.join(os.tmpdir(), "azhar-speech-probe");
const file = path.resolve(process.argv[2] || path.join(__dirname, "..", "dist", "AzharTeacher-offline.html"));

app.commandLine.appendSwitch("disable-gpu");

function log(label, obj) {
  console.log("[probe] " + label + ": " + (typeof obj === "string" ? obj : JSON.stringify(obj)));
}

async function run() {
  fs.mkdirSync(outDir, { recursive: true });
  const win = new BrowserWindow({
    width: 1280, height: 860, show: true,
    webPreferences: { sandbox: false, contextIsolation: false, nodeIntegration: false }
  });
  await win.loadFile(file);
  await new Promise((r) => setTimeout(r, 6000));   /* شاشة الترحيب */

  /* 1) الأصوات اللي المحرك شايفها */
  const diag = await win.webContents.executeJavaScript(
    "JSON.stringify(window.AZHAR_SPEECH ? window.AZHAR_SPEECH.diagnose() : {missing:true})"
  );
  log("diagnose", diag);

  /* 2) نطق فعلي: سؤال حقيقي + إجابة، عند كل سرعة، بقياس onstart→onend */
  const measured = await win.webContents.executeJavaScript(`(async () => {
    const out = { samples: [], utterances: [] };
    const items = Object.values(window.ITEMS || {});
    const mcq = items.filter(function (i) { return i.type !== "essay" && i.options && i.options[i.answer] != null; });
    const q = mcq.find(function (i) { return /[\\u0600-\\u06FF]/.test(i.text) && i.text.length > 40; }) || mcq[0];
    const answer = "الإجابة الصحيحة: " + q.options[q.answer] + ". " + (q.explain || "");
    out.sample = { question: q.text, answer: answer, qChars: q.text.length, aChars: answer.length };
    function voices() { return window.speechSynthesis ? (window.speechSynthesis.getVoices() || []) : []; }
    function arVoice() {
      const ar = voices().filter(function (v) { return /^ar(\\b|[-_])/i.test(v.lang || ""); });
      return ar.filter(function (v) { return /^ar[-_]eg/i.test(v.lang); })[0] || ar[0] || null;
    }
    function speakOnce(text, rate) {
      return new Promise(function (resolve) {
        const u = new SpeechSynthesisUtterance(text);
        const v = arVoice();
        if (v) { u.voice = v; u.lang = v.lang; }
        u.rate = rate; u.volume = 1; u.pitch = 1;
        const t0 = performance.now();
        let started = null, done = false;
        function fin(extra) {
          if (done) return; done = true;
          resolve(Object.assign({ rate: rate, totalMs: Math.round(performance.now() - t0),
            startMs: started == null ? null : Math.round(started - t0) }, extra));
        }
        u.onstart = function () { started = performance.now(); };
        u.onend = function () { fin({ ok: true }); };
        u.onerror = function (e) { fin({ ok: false, error: (e && e.error) || "error" }); };
        try { window.speechSynthesis.speak(u); } catch (e) { fin({ ok: false, error: String(e) }); }
        setTimeout(function () { fin({ ok: false, error: "timeout" }); }, 90000);
      });
    }
    if (!arVoice()) { out.noVoice = true; return out; }
    for (const rate of [1, 1.15, 1.3, 1.5, 1.75]) {
      const r = await speakOnce(q.text, rate);
      r.chars = q.text.length;
      r.charsPerSec = r.ok ? +(q.text.length / (r.totalMs / 1000)).toFixed(2) : null;
      out.samples.push(r);
      await new Promise(function (res) { setTimeout(res, 400); });
    }
    const a = await speakOnce(answer, 1.3);
    a.chars = answer.length;
    a.charsPerSec = a.ok ? +(answer.length / (a.totalMs / 1000)).toFixed(2) : null;
    a.what = "answer at 1.3";
    out.samples.push(a);
    return out;
  })()`);

  log("measured", JSON.stringify(measured).slice(0, 4000));

  /* 3) دوسة حقيقية على الزر: الزر يبان، الضغط يبدأ نطق، والنطق يخلص */
  const click = await win.webContents.executeJavaScript(`(async () => {
    window.AZHAR_GOTO("quizzes");
    await new Promise(function (r) { setTimeout(r, 400); });
    const id = Object.keys(window.QUIZZES || {})[0];
    window.AZHAR_GOTO("quiz:" + id);
    await new Promise(function (r) { setTimeout(r, 600); });
    const btn = document.querySelector("#view [data-speak]");
    if (!btn) return { clicked: false, why: "no button on the quiz screen" };
    const label = btn.getAttribute("data-label");
    btn.click();
    const t0 = performance.now();
    let speakingSeen = false, ended = false;
    for (let i = 0; i < 300; i++) {
      await new Promise(function (r) { setTimeout(r, 100); });
      if (window.speechSynthesis.speaking) speakingSeen = true;
      if (speakingSeen && !window.speechSynthesis.speaking) { ended = true; break; }
    }
    return { clicked: true, label: label, speakingSeen: speakingSeen, ended: ended,
      seconds: Math.round((performance.now() - t0) / 100) / 10,
      diag: window.AZHAR_SPEECH.diagnose() };
  })()`);
  log("click", JSON.stringify(click).slice(0, 2000));

  /* 4) صور الشاشة */
  try {
    const img1 = await win.capturePage();
    fs.writeFileSync(path.join(outDir, "question.png"), img1.toPNG());
    await win.webContents.executeJavaScript("window.AZHAR_GOTO('settings')");
    await new Promise((r) => setTimeout(r, 800));
    const img2 = await win.capturePage();
    fs.writeFileSync(path.join(outDir, "settings.png"), img2.toPNG());
    log("screenshots", outDir);
  } catch (e) { log("screenshot-failed", String(e)); }

  console.log("PROBE_JSON " + JSON.stringify({ diag: JSON.parse(diag), measured: measured, click: click }));
  app.exit(0);
}

app.whenReady().then(run).catch((e) => { console.error("probe failed:", e); app.exit(1); });
