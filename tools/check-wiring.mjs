/* بوابة الربط: الملف اللي بيتشحن ومحدش بيحمّله هو فشل المشروع ده بالتحديد.
   أي صفحة/معمل/ودجت جديد لازم يكون في تلات أماكن مع بعض:
     ١) الملف نفسه في جذر المستودع
     ٢) لستة `scripts` جوه bundle.mjs (الأوفلاين بيتبني منها)
     ٣) وسم <script src="..."> في index.html
   وأي اسم في (٢) أو (٣) وملفه مش موجود = فشل كمان.
   السبب المباشر: صفحتين اتشحنوا ميتين لأن bundle.mjs عنده لستة مكتوبة بإيده.
   التشغيل: node tools/check-wiring.mjs [root] */
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const FAMILIES = [
  { name: "lesson", re: /^lesson-[a-z0-9-]+\.js$/i, fail: true },
  { name: "lab", re: /^lab-[a-z0-9-]+\.js$/i, fail: true },
  { name: "widget", re: /^widget-[a-z0-9-]+\.js$/i, fail: false },
];

export function readLists(root) {
  const bundleSrc = readFileSync(join(root, "bundle.mjs"), "utf8");
  const at = bundleSrc.indexOf("const scripts = [");
  if (at < 0) throw new Error("bundle.mjs: no `const scripts = [` array found");
  const rest = bundleSrc.slice(at);
  const end = rest.indexOf("];");
  if (end < 0) throw new Error("bundle.mjs: scripts array is not closed");
  const bundle = new Set((rest.slice(0, end).match(/"([^"]+\.js)"/g) || []).map((s) => s.slice(1, -1)));
  const indexSrc = readFileSync(join(root, "index.html"), "utf8");
  const index = new Set([...indexSrc.matchAll(/<script[^>]+src="([^"]+\.js)"/g)].map((m) => m[1]));
  return { bundle, index };
}

export function checkWiring(root) {
  const { bundle, index } = readLists(root);
  const problems = [];
  const notes = [];
  const all = readdirSync(root);

  for (const fam of FAMILIES) {
    const onDisk = new Set(all.filter((f) => fam.re.test(f)));
    for (const f of onDisk) {
      const missing = [];
      if (!bundle.has(f)) missing.push("bundle.mjs scripts");
      if (!index.has(f)) missing.push("index.html <script>");
      if (missing.length) {
        const row = { file: f, family: fam.name, kind: "not wired", detail: missing.join(" + ") };
        (fam.fail ? problems : notes).push(fam.fail ? row : "not wired: " + f + " (" + row.detail + ")");
      }
    }
    /* الاتجاه التاني: اسم مربوط وملفه مش موجود */
    for (const [list, set] of [["bundle.mjs", bundle], ["index.html", index]]) {
      for (const f of set) {
        if (!fam.re.test(f)) continue;
        if (!existsSync(join(root, f))) {
          const row = { file: f, family: fam.name, kind: "wired but missing", detail: list };
          (fam.fail ? problems : notes).push(fam.fail ? row : "wired but missing: " + f + " (" + list + ")");
        }
      }
    }
  }

  /* نسخ مكررة: صفحة رفع GitHub بتعمل «اسم (2).ext» بدل ما تستبدل الملف،
     فبيدخل المستودع ملف زيادة محدش بيحمّله. حصلت مرتين وواحدة منهم اتشحنت. */
  for (const f of all) {
    if (/\(\d+\)/.test(f) || /\bcopy\b/i.test(f) || /\bfinal\b/i.test(f)) {
      problems.push({ file: f, family: "stray", kind: "duplicate-style file name", detail: "looks like an upload rename, not a real source file" });
    }
  }

  /* لستة الأسماء المكررة في bundle (تحميل مرتين) */
  const bundleSrc = readFileSync(join(root, "bundle.mjs"), "utf8");
  const at = bundleSrc.indexOf("const scripts = [");
  const rest = bundleSrc.slice(at);
  const names = (rest.slice(0, rest.indexOf("];")).match(/"([^"]+\.js)"/g) || []).map((s) => s.slice(1, -1));
  const seen = new Set();
  for (const n of names) {
    if (seen.has(n)) notes.push("bundle.mjs lists " + n + " more than once");
    seen.add(n);
  }
  return { problems, notes, counts: { lesson: [...all].filter((f) => FAMILIES[0].re.test(f)).length, lab: [...all].filter((f) => FAMILIES[1].re.test(f)).length, widget: [...all].filter((f) => FAMILIES[2].re.test(f)).length } };
}


/* بوابة الأشكال: كل مرجع src في data-figures-science.js لازم يلاقي ملفه في dist.
   السبب: درس التدخين فضل ستة أسابيع بستة أشكال مكسورة لأن المرجع كان لمسار
   مش موجود، والصور بتفشل كـload مش كـrequest فمفيش حاجة بتصرخ.
   العلوم = فشل. باقي المواد = عدّ في الآخر بس (فيها ٨٣ مرجع ناقص معروف). */
export function checkFigureRefs(root, distDir, failSubjects = ["science"]) {
  const problems = [];
  const counts = {};
  const files = readdirSync(root).filter((f) => /^data-figures-[a-z0-9-]+\.js$/i.test(f));
  for (const f of files) {
    const subject = (f.match(/^data-figures-([a-z0-9-]+)\.js$/i) || [])[1] || f;
    const src = readFileSync(join(root, f), "utf8");
    const refs = new Set((src.match(/"(assets\/[^"]+\.(?:jpg|jpeg|png|webp|svg|gif))"/gi) || []).map((q) => q.slice(1, -1)));
    let missing = 0;
    for (const r of refs) {
      if (existsSync(join(distDir, r))) continue;
      missing++;
      if (failSubjects.includes(subject)) problems.push({ file: f, subject, ref: r });
    }
    counts[subject] = { refs: refs.size, missing };
  }
  return { problems, counts };
}


/* بوابة المعامل: ملف لاب محمّل ومش متوصّل في أي مكان = معمل بيتبعت ومش بيظهر.
   المصادر اللي بتوصّل معمل: extraLabs في app.js، جدول LESSON_LABS في science-anims.js،
   أو صفحة درس (lesson-*.js) بتحط له [data-science-lab]. index.html وbundle.mjs مش دليل:
   بيذكروا اسم الملف مش إنه بيتركّب. */
const PARKED_LABS = {
  /* مفيش حاليًا: lab-geology اتشال بعد ما تاباته اتغطّت في lab-strata وlab-geotime. */
};

export function checkLabMounts(root) {
  const all = readdirSync(root);
  const labs = all.filter((f) => /^lab-[a-z0-9-]+\.js$/i.test(f));
  const sources = ["app.js", "science-anims.js"].concat(all.filter((f) => /^lesson-[a-z0-9-]+\.js$/i.test(f)));
  const text = {};
  for (const f of sources) if (existsSync(join(root, f))) text[f] = readFileSync(join(root, f), "utf8");
  const problems = [];
  const notes = [];
  for (const f of labs) {
    const id = f.replace(/\.js$/i, "");
    /* ملفات مساعدة (زي lab-matter-visuals-b اللي بيسجّل رسّاماته في AzharScience.matterDraw
       وlab-matter بيناديها) مش معامل ليها عنصر، فمش داخلة الفحص. */
    const own = readFileSync(join(root, f), "utf8");
    if (!/labs\[/.test(own)) { notes.push("not a mountable lab (no labs[] registration): " + f); continue; }
    const where = Object.keys(text).filter((g) => text[g].includes(id));
    if (where.length) continue;
    if (PARKED_LABS[id]) notes.push("lab not mounted: " + id + " (" + PARKED_LABS[id] + ")");
    else problems.push({ file: f, kind: "loaded but never mounted", detail: "not in app.js extraLabs, science-anims.js or any lesson page" });
  }
  return { problems, notes, labs: labs.length };
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  const root = process.argv[2] ? process.argv[2] : dirname(dirname(fileURLToPath(import.meta.url)));
  const { problems, notes, counts } = checkWiring(root);
  for (const n of notes) console.log("note: " + n);
  if (problems.length) {
    console.error("\nFAIL: a script file and its wiring disagree (" + problems.length + "):");
    for (const p of problems) console.error("  - " + p.file + " [" + p.family + "]: " + p.kind + " (" + p.detail + ")");
    process.exit(1);
  }
  console.log("OK: every lesson and lab file is wired in both bundle.mjs and index.html (" + counts.lesson + " lesson, " + counts.lab + " lab, " + counts.widget + " widget on disk).");
}
