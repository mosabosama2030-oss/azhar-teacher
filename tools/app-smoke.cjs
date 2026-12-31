/* app-smoke.cjs — يشغّل التطبيق المجمّع الحقيقي (العملية الرئيسية + النافذة) وبيصوّرها.
   السبب: كل البوابات التانية بتفتح index.html في متصفح، فمش بتشغّل main.js خالص.
   1.1.5 طلعت للمستخدم وكرشت أول ما فتحت بـ"Cannot find module './export/store.js'"
   وكل البوابات كانت خضرا. الفحص ده بيشغّل نفس الـexe اللي المستخدم بيوصله.
   التشغيل: node tools/app-smoke.cjs [path\to\AzharTeacher.exe] [out.png]
   النجاح: العملية عاشت، النافذة فتحت، العنوان ظهر، وصورة اتحفظت. */
const { spawn } = require("node:child_process");
const { existsSync, mkdirSync } = require("node:fs");
const { dirname, resolve, join } = require("node:path");

const root = resolve(__dirname, "..");
const exe = resolve(process.argv[2] || join(root, "release", "win-ia32-unpacked", "AzharTeacher.exe"));
const shot = resolve(process.argv[3] || join(root, "dist", "app-window.png"));
const PORT = 9333;

function fail(msg, extra) {
  console.error("FAIL: " + msg);
  if (extra) console.error(String(extra).slice(0, 4000));
  process.exit(1);
}

(async () => {
  if (!existsSync(exe)) fail("the packaged exe is not there: " + exe);
  mkdirSync(dirname(shot), { recursive: true });

  let out = "";
  const child = spawn(exe, ["--remote-debugging-port=" + PORT, "--disable-gpu", "--no-sandbox"], {
    cwd: dirname(exe),
    stdio: ["ignore", "pipe", "pipe"]
  });
  child.stdout.on("data", (d) => (out += d.toString()));
  child.stderr.on("data", (d) => (out += d.toString()));

  let exited = null;
  child.on("exit", (code, sig) => (exited = { code, sig }));

  /* ١. العملية لازم تعيش — الكراش بيقفلها في أول ثانية */
  for (let i = 0; i < 40; i++) {
    await new Promise((r) => setTimeout(r, 500));
    if (exited) fail("the app exited right after launch (code " + exited.code + ")", out);
    if (out.indexOf("Uncaught Exception") >= 0 || out.indexOf("A JavaScript error occurred") >= 0) {
      fail("the main process threw on startup", out);
    }
  }
  console.log("PASS  the packaged app is still running after 20s");

  /* ٢. النافذة بتفتح فعلًا وبتعرض الشاشة الرئيسية */
  const puppeteer = require("puppeteer");
  let browser = null;
  for (let i = 0; i < 20; i++) {
    try {
      browser = await puppeteer.connect({ browserURL: "http://127.0.0.1:" + PORT, defaultViewport: null });
      break;
    } catch (e) {
      await new Promise((r) => setTimeout(r, 500));
    }
  }
  if (!browser) fail("could not attach to the running app on port " + PORT, out);

  const pages = await browser.pages();
  const page = pages.find((p) => /index\.html|file:/.test(p.url())) || pages[0];
  if (!page) fail("the app opened no window", out);
  await page.waitForFunction(() => document.body && document.body.innerText.trim().length > 20, { timeout: 20000 })
    .catch(() => fail("the window never rendered any text", out));

  const info = await page.evaluate(() => ({
    url: location.href,
    title: document.title,
    text: document.body.innerText.replace(/\s+/g, " ").slice(0, 300),
    view: !!document.getElementById("view")
  }));
  console.log("window: " + JSON.stringify(info));

  if (!info.view) fail("the main screen (#view) is not in the window", out);
  const viewText = await page.evaluate(() => {
    const v = document.getElementById("view");
    return v ? v.innerText.replace(/\s+/g, " ").trim().slice(0, 200) : "";
  });
  console.log("home screen text: " + JSON.stringify(viewText));
  if (viewText.length < 20) fail("the home screen (#view) rendered empty", out);
  console.log("PASS  the home screen is rendered in the packaged app");

  await page.screenshot({ path: shot });
  console.log("PASS  screenshot saved: " + shot);

  await browser.disconnect();
  child.kill();
  console.log("OK: the packaged app opens, renders the home screen and stays alive.");
  process.exit(0);
})().catch((e) => fail(e && e.message, e && e.stack));
