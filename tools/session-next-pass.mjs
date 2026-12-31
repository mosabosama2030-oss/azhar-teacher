/* بوابة «السؤال التالي»: بتدوس تدريب حقيقي، تجاوب، وتدوس الزر نفسه وتتأكد إن
   السؤال اللي على الشاشة اتغيّر والعدّاد زاد.
   السبب: الزر كان بيترسم بـdata-snext والمستمع الوحيد كان في app-ext.js جوّه
   ربط شاشة السجل اللي ما فيهاش الزر، فكان ميت في كل جلسات التدريب والامتحان.
   التشغيل: node tools/session-next-pass.mjs [dist/AzharTeacher-offline.html] */
import { dirname, join, resolve } from "node:path";
import { existsSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";

let puppeteer;
try { puppeteer = (await import("puppeteer")).default; }
catch (e) { puppeteer = (await import("puppeteer-core")).default; }

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const file = resolve(process.argv[2] || join(root, "dist", "AzharTeacher-offline.html"));
const SHOTS = process.env.NEXT_SHOTS || join(tmpdir(), "azhar-next-shots");
mkdirSync(SHOTS, { recursive: true });
if (!existsSync(file)) { console.error("session-next-pass: missing " + file); process.exit(2); }

const fails = [];
const check = (name, ok, detail) => {
  console.log((ok ? "  ok   " : "  FAIL ") + name + (ok || detail == null ? "" : " — " + detail));
  if (!ok) fails.push(name);
};

const browser = await puppeteer.launch({ headless: "new", args: ["--no-sandbox", "--allow-file-access-from-files", "--mute-audio"] });
const page = await browser.newPage();
await page.setViewport({ width: 1280, height: 900 });
const errors = [];
page.on("pageerror", (e) => errors.push(String(e.message).slice(0, 120)));
await page.goto("file://" + file, { waitUntil: "load" });
await new Promise((r) => setTimeout(r, 2500));

const click = (sel) => page.evaluate((s) => { const el = document.querySelector(s); if (!el) return false; el.click(); return true; }, sel);
const text = (sel) => page.evaluate((s) => { const el = document.querySelector(s); return el ? el.innerText.replace(/\s+/g, " ").trim() : ""; }, sel);

/* ١. مادة فيها أسئلة اختيار، وبعدها «تدريب تكيفي» */
const opened = await page.evaluate(() => {
  const b = [...document.querySelectorAll("button,a")].find((x) => x.textContent.includes("المواد"));
  if (b) b.click();
  return !!b;
});
await new Promise((r) => setTimeout(r, 900));
const sub = await page.evaluate(() => {
  const cards = [...document.querySelectorAll("[data-subject]")];
  const pick = cards.find((c) => c.getAttribute("data-subject") === "science") || cards[0];
  if (!pick) return null;
  pick.click();
  return pick.getAttribute("data-subject");
});
check("اتفتحت مادة", opened && !!sub, String(sub));
await new Promise((r) => setTimeout(r, 1200));

const started = await click('[data-start][data-mode="practice"]');
check("اتبدأت جلسة تدريب", started);
await new Promise((r) => setTimeout(r, 1200));

const counterOf = () => page.evaluate(() => {
  const m = (document.getElementById("view") || document.body).innerText.match(/سؤال\s*[٠-٩0-9]+\s*من\s*[٠-٩0-9]+/);
  return m ? m[0].replace(/\s+/g, " ") : "";
});
const questionOf = () => page.evaluate(() => {
  const q = document.querySelector("#view .card");
  return q ? q.innerText.replace(/\s+/g, " ").slice(0, 160) : "";
});

const c0 = await counterOf();
const q0 = await questionOf();
check("شاشة الجلسة فيها عدّاد سؤال", /سؤال/.test(c0), c0);

/* ٢. عشّر مرات: جاوب، دوس «السؤال التالي»، اتأكد إن السؤال اتغيّر */
let moved = 0, tried = 0, firstShotTaken = false;
for (let i = 0; i < 10; i++) {
  const answered = await page.evaluate(() => {
    const o = document.querySelector("[data-sopt]:not([disabled])");
    if (!o) return false;
    o.click();
    return true;
  });
  if (!answered) break;
  await new Promise((r) => setTimeout(r, 500));
  const before = await questionOf();
  const nextThere = await click("[data-snext]");
  if (!nextThere) break;
  tried++;
  await new Promise((r) => setTimeout(r, 700));
  const after = await questionOf();
  if (after && after !== before) moved++;
  if (!firstShotTaken) {
    await page.screenshot({ path: join(SHOTS, "after-next.png") });
    console.log("  counter after first next: " + (await counterOf()));
    const shotCounter = await counterOf();
    check("العدّاد بقى «سؤال ٢ من ...» بعد أول ضغطة", /سؤال\s*[٢2]\s*من/.test(shotCounter), shotCounter);
    firstShotTaken = true;
  }
  const done = await page.evaluate(() => !!document.querySelector("[data-again]"));
  if (done) break;
}

check("الزر غيّر السؤال في كل ضغطة", tried > 0 && moved === tried, moved + "/" + tried);
check("الزر اتجرب عشر مرات على الأقل", tried >= 9, String(tried));
check("مفيش أخطاء في الكونسول", errors.length === 0, JSON.stringify(errors.slice(0, 3)));

console.log("screenshots: " + SHOTS);
await browser.close();
if (fails.length) { console.error("\nsession-next-pass: " + fails.length + " check(s) failed"); process.exit(1); }
console.log("\nsession-next-pass: all checks passed");
