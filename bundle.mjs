import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
import { unpackAssetZips } from "./tools/unzip.mjs";
unpackAssetZips(root);
const read = (f) => readFileSync(join(root, f), "utf8");

/* الأصول الثنائية (الخطوط وأصوات التعليقات) توصل كحزم base64 نصية، لأن محرر الويب على
   GitHub نصّي فقط. نفكّها هنا جوه السكربت نفسه: مفيش اعتماد على أداة خارجية ولا على
   مجلد assets موجود قبل البناء، فالبناء يشتغل في CI وفي أي نسخة نظيفة من المستودع. */
function unpackAssets() {
  const packs = [];
  for (const f of readdirSync(root)) if (/^apack-\d+\.txt$/.test(f)) packs.push(join(root, f));
  const alt = join(root, "assets-pack");
  if (existsSync(alt)) {
    for (const f of readdirSync(alt, { recursive: true })) {
      if (typeof f === "string" && f.endsWith(".txt")) packs.push(join(alt, f));
    }
  }
  const parts = {};
  for (const p of packs) {
    for (const line of readFileSync(p, "utf8").split("\n")) {
      if (!line.trim()) continue;
      const i = line.indexOf("\t");
      if (i < 0) continue;
      const path = line.slice(0, i);
      (parts[path] = parts[path] || []).push(line.slice(i + 1).trim());
    }
  }
  let written = 0, forced = 0;
  for (const [p, list] of Object.entries(parts)) {
    /* _replace/ يعني «ده بديل مقصود»: بيتكتب دايمًا فوق اللي قبله، لأن الحزم
       القديمة بتفك الأول ومفيش طريقة تانية تغيّر صورة موجودة في حزمة قديمة. */
    const force = p.startsWith("_replace/");
    const rel = force ? p.slice("_replace/".length) : p;
    const out = join(root, rel);
    if (!force && existsSync(out)) continue;
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, Buffer.from(list.join(""), "base64"));
    if (force) forced++; else written++;
  }
  console.log("assets: unpacked", written, "files from", packs.length, "packs" + (forced ? " (+" + forced + " replacements)" : ""));
}
unpackAssets();

const fdir = join(root, "assets", "fonts");

/* البنوك: كل ملفات data-bank-* تدخل البناء، مش قائمة مكتوبة بالإيد.
   البنوك القديمة (a/b/c) تعيد بناء الكائن بـObject.assign فلازم تتقدّم على غيرها،
   والباقي بيضيف على الموجود، فترتيبه بينه وبين نفسه أبجدي رقمي (m1 قبل m10). */
const isBank = (f) => /^data-bank-[a-z0-9-]+\.js$/.test(f);
const bankKey = (f) => {
  /* أسماء البنوك الجديدة فيها شرطة (data-bank-english-expand.js) فالتقسيم هنا
     بالاسم نفسه: الأساس = الاسم من غير الأرقام اللي في آخره. */
  const m = /^data-bank-([a-z0-9-]+)\.js$/.exec(f);
  const s = m ? m[1] : f;
  const num = /(\d+)$/.exec(s);
  return [s.replace(/\d+$/, ""), num ? parseInt(num[1], 10) : 0];
};
const bankFiles = readdirSync(root).filter(isBank);
const assignStyle = (f) => read(f).includes("Object.assign(window.QUIZZES");
bankFiles.sort((x, y) => {
  const ax = assignStyle(x) ? 0 : 1, ay = assignStyle(y) ? 0 : 1;
  if (ax !== ay) return ax - ay;
  const kx = bankKey(x), ky = bankKey(y);
  if (kx[0] !== ky[0]) return kx[0] < ky[0] ? -1 : 1;
  return kx[1] - ky[1];
});

/* نفس القائمة تُكتب في index.html كوسوم script، لأن نسخة الإلكترون (main.js) تفتح
   index.html من داخل الـasar ومبتشوفش bundle.mjs خالص. */
const bankBlock = "<!-- banks:start -->\n" +
  bankFiles.map((f) => `<script src="${f}"></script>`).join("\n") +
  "\n<!-- banks:end -->";
const indexSrc = read("index.html");
if (indexSrc.includes("<!-- banks:start -->")) {
  const next = indexSrc.replace(/<!-- banks:start -->[\s\S]*?<!-- banks:end -->/, bankBlock);
  if (next !== indexSrc) writeFileSync(join(root, "index.html"), next, "utf8");
}

let html = read("index.html");
html = html.replace('<link rel="stylesheet" href="styles.css">', "<style>\n" + read("styles.css") + "\n</style>");
for (const c of ["theme-1.css","theme-2.css","theme-3.css","theme-4.css","art.css"]) {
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
  g1:"g1", g2:"g2", g3:"g3", g4:"g4", c1:"c1", c2:"c2", c3:"c3", w1:"w1", w2:"w1",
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
/* الأشكال: الصور بتتحول base64 جوه الملف الواحد. من غير كده الصور تطلع مكسورة في النسخة
   الأوفلاين (ملف HTML واحد) لأن مسار assets/figures مش موجود جنبه. */
let figureData = {};
try {
  if (process.env.FIGURES_INLINE !== "1") throw new Error("files mode: الصور بتتحمّل من assets، مش base64");
  const seen = new Set();
  for (const f of readdirSync(root).filter(n => /^data-figures-.*\.js$/.test(n))) {
    const txt = readFileSync(join(root, f), "utf8");
    const re = /src:\s*"([^"]+)"/g;
    let m;
    while ((m = re.exec(txt))) seen.add(m[1]);
  }
  for (const src of seen) {
    const jpg = src.replace(/\.(png|jpe?g)$/i, ".jpg");
    const pick = existsSync(join(root, jpg)) ? jpg : (existsSync(join(root, src)) ? src : null);
    if (!pick) continue;
    const mime = /\.png$/i.test(pick) ? "image/png" : (/\.svg$/i.test(pick) ? "image/svg+xml" : "image/jpeg");
    figureData[src] = "data:" + mime + ";base64," + readFileSync(join(root, pick)).toString("base64");
  }
  console.log("figures inlined: " + Object.keys(figureData).length);
} catch (e) { console.log("figures inline skipped: " + e.message); }
/* وضع الملفات (الافتراضي): الصور تفضل ملفات في assets/figures، وبننسخها جنب الـHTML
   في dist عشان النسخة الأوفلاين تحمّلها بالمسار من غير ما نحقن ميجابايتات base64. */
if (!Object.keys(figureData).length) {
  try {
    const src = join(root, "assets", "figures");
    const dst = join(root, "dist", "assets", "figures");
    if (existsSync(src)) {
      let copied = 0;
      /* نسخ متداخل: مجلدات زي assets/figures/science/u1l3 بتفضل جوه science،
         والنسخ بسطح واحد كان بيسيبها بره dist. */
      const walkFig = (from, to) => {
        mkdirSync(to, { recursive: true });
        for (const e of readdirSync(from, { withFileTypes: true })) {
          if (e.isDirectory()) { walkFig(join(from, e.name), join(to, e.name)); continue; }
          if (!/\.(jpg|svg)$/i.test(e.name)) continue;
          writeFileSync(join(to, e.name), readFileSync(join(from, e.name)));
          copied++;
        }
      };
      walkFig(src, dst);
      console.log("figures copied to dist/assets/figures: " + copied);
      /* صور العناصر: نفس الفكرة — ملفات جانب الـHTML */
      const esrc = join(root, "assets", "elements"), edst = join(root, "dist", "assets", "elements");
      if (existsSync(esrc)) {
        mkdirSync(edst, { recursive: true });
        for (const f of readdirSync(esrc)) {
          if (!/\.(jpg|png|json)$/i.test(f)) continue;
          writeFileSync(join(edst, f), readFileSync(join(esrc, f)));
        }
        console.log("elements copied to dist/assets/elements");
      }
      const fsrc = join(root, "assets", "fonts"), fdst = join(root, "dist", "assets", "fonts");
      if (existsSync(fsrc)) {
        mkdirSync(fdst, { recursive: true });
        for (const f of readdirSync(fsrc)) {
          if (!/\.(woff2?|ttf|txt)$/i.test(f)) continue;
          writeFileSync(join(fdst, f), readFileSync(join(fsrc, f)));
        }
        console.log("fonts copied to dist/assets/fonts");
      }
      /* طبقة الجرافيكس (scene-kit): ملفات جانب الـHTML زي الصور */
      const gsrc = join(root, "assets", "graphics"), gdst = join(root, "dist", "assets", "graphics");
      if (existsSync(gsrc)) {
        mkdirSync(gdst, { recursive: true });
        for (const f of readdirSync(gsrc)) {
          if (!/\.(css|js|json|svg|png|jpg)$/i.test(f)) continue;
          writeFileSync(join(gdst, f), readFileSync(join(gsrc, f)));
        }
        console.log("graphics copied to dist/assets/graphics");
      /* حزمة الرسومات: صور webp + سكربت SCI في جذر assets */
      const psrc = join(root, "assets", "photos"), pdst = join(root, "dist", "assets", "photos");
      if (existsSync(psrc)) {
        mkdirSync(pdst, { recursive: true });
        for (const f of readdirSync(psrc)) {
          if (!/\.(webp|png|jpg)$/i.test(f)) continue;
          writeFileSync(join(pdst, f), readFileSync(join(psrc, f)));
        }
        console.log("photos copied to dist/assets/photos");
      }
      /* صوت الأنيميشن: assets/audio/<layer>/*.mp3 — بيتنسخ زي الصور بالظبط. */
      const asrc = join(root, "assets", "audio"), adst = join(root, "dist", "assets", "audio");
      if (existsSync(asrc)) {
        for (const sub of readdirSync(asrc, { withFileTypes: true })) {
          if (!sub.isDirectory()) continue;
          mkdirSync(join(adst, sub.name), { recursive: true });
          for (const f of readdirSync(join(asrc, sub.name))) {
            if (!/\.(mp3|wav|ogg|m4a)$/i.test(f)) continue;
            writeFileSync(join(adst, sub.name, f), readFileSync(join(asrc, sub.name, f)));
          }
        }
        console.log("audio copied to dist/assets/audio");
      }
      const sciSrc = join(root, "assets", "graphics-science.js");
      if (existsSync(sciSrc)) {
        writeFileSync(join(root, "dist", "assets", "graphics-science.js"), readFileSync(sciSrc));
        console.log("graphics-science.js copied to dist/assets");
      }
      }
    }
  } catch (e) { console.log("figures copy skipped: " + e.message); }
}

html = html.replace("</body>", "\n<script>window.AZHAR_VOICE_DATA = " + JSON.stringify(voice) + ";<\/script>\n<script>window.FIGURE_DATA = " + JSON.stringify(figureData) + ";<\/script>\n</body>");

const scripts = ["data-config.js", "art.js", "data-themes.js", "speech.js", "data-timetable.js", "data-subjects.js", "data-content.js", "data-lessons.js", "social-lessons-bodies.js", "data-science-examnotes.js", "data-lessons-english.js", "data-lessons-osoul2.js", "data-lessons-arabic2.js", "data-examples-science.js", "data-examples-math.js", "analytics-performance.js", "analytics-time.js", "analytics-insights.js", "analytics-advice.js", "analytics-content.js", "data-content-report.js", "data-figures-english.js", "data-figures-advanced.js", "data-figures-arabic1.js", "data-figures-arabic2.js", "data-examples-english.js", "data-examples-advanced.js", "data-examples-arabic1.js", "data-examples-arabic2.js", "data-explain-science.js", "data-figures-science.js", "data-figures-science-real.js", "data-figures-social.js", "data-figures-culture.js", "data-figures-math.js", "data-examples-social.js", "data-examples-culture.js", "lab-electricity.js", "lab-genetics.js", "lab-matter.js", "lab-matter-visuals-b.js", "lab-decomposition.js", "data-elements-photo.js", "widget-science-0-1.js", "widget-science-0-1-lab.js", "widget-science-0-2.js", "widget-science-1-0.js", "widget-science-1-1.js", "widget-science-1-2.js", "widget-science-2-0.js", "widget-science-2-1.js", "widget-science-3-0.js", "widget-science-3-1.js", "lab-chem-language.js", "bond-anim-memory.js", "lab-equations.js", "lab-equations-game.js", "lab-smoking.js", "lab-circuits.js", "lab-magnetism.js", "lab-geotime.js", "lab-selection.js", "lab-strata.js", "science-touch.js", "lesson-u1l1.js", "lesson-u1l2.js", "lesson-u1l3.js", "lesson-u2l1.js", "lesson-u2l2.js", "lesson-u2l3.js", "lesson-u3l0.js", "lesson-u4l0.js", "lesson-u4l1.js", "lesson-u3l1.js", "guided-layer.js", "fullscreen-layer.js", "atom-anim-science.js", "bond-anim-science.js", "reaction-anim-science.js", "redox-anim-science.js", "science-anims.js", "motion-science.js", "narration-science-unit1.js", "narration-science-0-1.js", "motion-narration.js", "assets/graphics-science.js", "graphics-anim-l8.js", "bridge-figures.js", ...bankFiles, "data-normalize.js", "data-stable-ids.js", "data-model-papers.js", "data-science-papers.js", "data-model-papers-math.js", "data-examnotes-math.js", "data-past-papers.js", "data-exam-notes.js", "data-sharia-papers.js", "data-papers-arabic-model.js", "data-papers-english-model.js", "app-screens.js", "data-videos.js", "data-external.js", "data-items.js", "data-simple.js", "assistant.js", "data-analytics.js", "data-planner.js", "data-exam-evidence.js", "app.js", "review.js", "app-ext.js", "advisor.js", "pressure.js", "report.js", "app-export.js", "search.js", "smart-search.js", "tests-sections.js", "bond-anim-dict.js", "lab-entry.js"];
let inline = "";
/* دروس الفقه الشافعي: تُضاف بعد data-lessons.js قبل بناء الحزمة */
const fiqhLessonFiles = ["data-lessons-fiqh.js", "data-lessons-fiqh-b1.js", "data-lessons-fiqh-b2.js", "data-lessons-fiqh-b3.js", "data-lessons-fiqh-b4.js"];
const fiqhAt = scripts.indexOf("review.js") > -1 ? scripts.indexOf("review.js") : scripts.indexOf("data-lessons.js");
scripts.splice(fiqhAt + 1, 0, ...fiqhLessonFiles.filter((f) => existsSync(join(root, f))));
/* امتحان المحاكاة: ملف مستقل بياخد مساراته بنفسه، فبيتضاف آخر القائمة (بعد app-ext.js)
   بدل ما نعدّل سطر المصفوفة، عشان الفرع مايتعارضش مع أي سطر main بيغيّره. */
if (existsSync(join(root, "mock-exam.js"))) scripts.push("mock-exam.js");
for (const s of scripts) inline += "\n<script>\n" + read(s).replace(/<\/script/gi, "<\\/script") + "\n</script>\n";
html = html.replace(/<script src="[^"]+"><\/script>\s*/g, "");
html = html.replace("</body>", inline + "</body>");

mkdirSync(join(root, "dist"), { recursive: true });
writeFileSync(join(root, "dist", "AzharTeacher-offline.html"), html, "utf8");
/* ختم البناء: أي فحص بعد كده يتأكد إنه بيفحص الملف اللي اتولد دلوقتي، مش نسخة قديمة */
const digest = createHash("sha256").update(html, "utf8").digest("hex");
writeFileSync(join(root, "dist", "build.json"), JSON.stringify({ sha256: digest, bytes: Buffer.byteLength(html, "utf8"), banks: bankFiles.length, builtAt: new Date().toISOString() }, null, 2));
console.log("banks:", bankFiles.length, "| voice clips:", Object.keys(voice).length, "| wrote dist/AzharTeacher-offline.html", html.length, "bytes");
