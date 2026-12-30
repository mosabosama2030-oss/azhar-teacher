import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const root = dirname(fileURLToPath(import.meta.url));
const read = (f) => readFileSync(join(root, f), "utf8");
/* الأصول الثنائية تأتي كحزم base64؛ نفكّها قبل التجميع لو مش موجودة */
try { execFileSync(process.execPath, [join(root, "tools", "assets-unpack.mjs")], { stdio: "ignore" }); } catch (e) {}
const fdir = join(root, "assets", "fonts");

let html = read("index.html");
html = html.replace('<link rel="stylesheet" href="styles.css">', "<style>\n" + read("styles.css") + "\n</style>");
for (const c of ["theme-1.css","theme-2.css","theme-3.css","theme-4.css"]) {
  html = html.replace(`<link rel="stylesheet" href="${c}">`, "<style>\n" + inlineFonts(read(c)) + "\n</style>");
}


/* الخطوط مدمجة كذلك: الملف الأوفلاين والتطبيق المثبّت يعملان بلا شبكة */
function inlineFonts(css) {
  return css.replace(/url\((["']?)assets\/fonts\/([^"')]+)\1\)/g, (m, q, f) => {
    try {
      const buf = readFileSync(join(fdir, f));
      const type = f.endsWith(".woff2") ? "font/woff2" : "font/woff";
      return `url(data:${type};base64,${buf.toString("base64")})`;
    } catch (e) { return m; }
  });
}

/* صوت التعليقات مدمج كـ data URI حتى يعمل الملف الأوفلاين بلا شبكة */
const vdir = join(root, "assets", "voice");
const vmap = {
  g1:"g1", g2:"g2", g3:"g3", g4:"g4", c1:"c1", c2:"c2", c3:"c3", w1:"w1", w2:"w2",
  f1:"f1", s1:"s1", e1:"e1", e2:"e2",
  "a-arabic2":"a1", "a-arabic1":"a2", "a-osoul2":"a3", "a-osoul1":"a4", "a-fiqh":"a5",
  "a-science":"a6", "a-social":"a7", "a-math":"a8", "a-english":"a9", "a-culture":"a10",
  "a-quran":"a11", "a-computer":"a12", "a-art":"a13", "a-advanced":"a14",
  "sfx-applause-long":"applause-long", "sfx-applause-short":"applause-short"
};
const voice = {};
for (const [id, f] of Object.entries(vmap)) {
  try {
    const b = readFileSync(join(vdir, f + ".mp3"));
    voice[id] = "data:audio/mpeg;base64," + b.toString("base64");
  } catch (e) { /* ملف ناقص: يُترك للنسخة الخارجية */ }
}
html = html.replace("</body>", "\n<script>window.AZHAR_VOICE_DATA = " + JSON.stringify(voice) + ";<\/script>\n</body>");

const scripts = ["data-config.js", "data-themes.js", "data-timetable.js", "data-subjects.js", "data-content.js", "data-lessons.js", "data-bank-a.js", "data-bank-b.js", "data-bank-c.js", "data-bank-k.js", "data-bank-d.js", "data-bank-e.js", "data-bank-f.js", "data-bank-g.js", "data-bank-h.js", "data-bank-i.js", "data-bank-j.js", "data-videos.js", "data-external.js", "data-dedupe.js", "data-items.js", "data-simple.js", "assistant.js", "data-analytics.js", "data-planner.js", "app.js", "app-ext.js", "app-export.js", "advisor.js", "pressure.js", "report.js"];
let inline = "";
for (const s of scripts) inline += "\n<script>\n" + read(s) + "\n</script>\n";
html = html.replace(/<script src="[^"]+"><\/script>\s*/g, "");
html = html.replace("</body>", inline + "</body>");

mkdirSync(join(root, "dist"), { recursive: true });
writeFileSync(join(root, "dist", "AzharTeacher-offline.html"), html, "utf8");
console.log("wrote dist/AzharTeacher-offline.html", html.length, "bytes");
