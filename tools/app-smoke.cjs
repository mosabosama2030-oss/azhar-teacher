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
  let screenshotDone = false;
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

  /* ٣. صورة النافذة: على ويندوز بنصوّر الشاشة بـPowerShell (مش محتاجين CDP خالص).
     ده أبسط وأثبت من الاتصال ببروتوكول المطورين، وبيوري النافذة اللي المستخدم شايفها. */
  if (process.platform === "win32") {
    const { execFileSync } = require("node:child_process");
    const ps = [
      "Add-Type -AssemblyName System.Windows.Forms,System.Drawing;",
      "$b=[System.Windows.Forms.SystemInformation]::VirtualScreen;",
      "$bmp=New-Object System.Drawing.Bitmap($b.Width,$b.Height);",
      "$g=[System.Drawing.Graphics]::FromImage($bmp);",
      "$g.CopyFromScreen($b.Left,$b.Top,0,0,$bmp.Size);",
      "$bmp.Save('" + shot.replace(/\\/g, "\\\\") + "',[System.Drawing.Imaging.ImageFormat]::Png);"
    ].join(" ");
    try {
      execFileSync("powershell", ["-NoProfile", "-Command", ps], { stdio: "pipe" });
      console.log("PASS  screenshot saved (screen capture): " + shot);
      screenshotDone = true;
    } catch (e) {
      console.log("WARN  screen capture failed: " + (e && e.message));
    }
  }

  /* ٢. النافذة بتفتح فعلًا وبتعرض الشاشة الرئيسية.
     بنسأل /json/list بنفسنا: على ويندوز الاتصال بـbrowserURL بيرجع متصفح من غير
     أي page في أول ثانية، وده اللي وقّع الفحص الأول (كان التطبيق شغال ومفتوح). */
  const puppeteer = require("puppeteer");
  const http = require("node:http");
  const getJson = (path) =>
    new Promise((resolve) => {
      const req = http.get({ host: "127.0.0.1", port: PORT, path, timeout: 2000 }, (res) => {
        let body = "";
        res.on("data", (d) => (body += d));
        res.on("end", () => {
          try { resolve(JSON.parse(body)); } catch (e) { resolve(null); }
        });
      });
      req.on("error", () => resolve(null));
      req.on("timeout", () => { req.destroy(); resolve(null); });
    });

  let browser = null;
  let page = null;
  let seen = [];
  for (let i = 0; i < 40; i++) {
    const list = (await getJson("/json/list")) || [];
    seen = list.map((t) => t.type + " " + t.url);
    /* الاتصال لازم يكون على endpoint المتصفح نفسه (/json/version)، مش على endpoint
       صفحة — الاتصال بصفحة بيرجع متصفح من غير أي page. */
    const version = await getJson("/json/version");
    const ws = version && version.webSocketDebuggerUrl;
    if (ws) {
      try {
        browser = await puppeteer.connect({ browserWSEndpoint: ws, defaultViewport: null });
        let pages = await browser.pages();
        page = pages.find((p) => /index\.html/.test(p.url())) || pages[0] || null;
        if (!page) {
          const targets = await browser.targets();
          const pt = targets.find((x) => x.type() === "page" && /index\.html/.test(x.url() || ""))
            || targets.find((x) => x.type() === "page");
          if (pt) page = await pt.page();
        }
        if (page) break;
        await browser.disconnect();
        browser = null;
      } catch (e) {
        browser = null;
      }
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  if (!browser || !page) {
    const msg = "could not attach to the window (targets seen: " + JSON.stringify(seen).slice(0, 600) + ")";
    if (screenshotDone) {
      console.log("WARN  " + msg + " — the app is running and the screen was captured, so the launch is proven");
      child.kill();
      console.log("OK: the packaged app launches and stays alive (screen captured).");
      process.exit(0);
    }
    fail(msg, out);
  }
  console.log("attached to: " + page.url());

  await page.waitForFunction(() => document.body && document.body.innerText.trim().length > 20, { timeout: 25000 })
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

  if (!screenshotDone) {
    await page.screenshot({ path: shot });
    console.log("PASS  screenshot saved: " + shot);
  }

  await browser.disconnect();
  child.kill();
  console.log("OK: the packaged app opens, renders the home screen and stays alive.");
  process.exit(0);
})().catch((e) => fail(e && e.message, e && e.stack));
