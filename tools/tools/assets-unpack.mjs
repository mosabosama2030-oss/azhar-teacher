/* يفكّ حزم الأصول (assets-pack/*.txt) إلى assets/voice و assets/fonts.
   السبب: محرر الويب على GitHub نصّي فقط، فالملفات الثنائية تُحمل base64 مقسّمة على حزم صغيرة.
   التشغيل: node tools/assets-unpack.mjs  — يتخطى أي ملف موجود بالفعل. */
import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const packDir = join(root, "assets-pack");
if (!existsSync(packDir)) { console.log("no assets-pack"); process.exit(0); }

const parts = {};
const files = readdirSync(packDir).filter((f) => /^pack-\d+\.txt$/.test(f)).sort();
for (const f of files) {
  for (const line of readFileSync(join(packDir, f), "utf8").split("\n")) {
    if (!line.trim()) continue;
    const i = line.indexOf("\t");
    if (i < 0) continue;
    const p = line.slice(0, i), b = line.slice(i + 1).trim();
    (parts[p] = parts[p] || []).push(b);
  }
}
let written = 0, skipped = 0;
for (const [p, list] of Object.entries(parts)) {
  const out = join(root, p);
  if (existsSync(out)) { skipped++; continue; }
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, Buffer.from(list.join(""), "base64"));
  written++;
}
console.log("assets-unpack: wrote", written, "skipped", skipped);
