/* فكّ حزم الصور (أشكال الدروس وصور العناصر والخطوط) بدون أي اعتماد خارجي.
   ليه؟ الحزم بتوصل كـzip لأن محرر الويب بياخد الملفات الثنائية زي ما هي، وفكّها
   وقت البناء بيخلّي أي نسخة نظيفة من المستودع تطلع نفس الناتج. وأداة `unzip`
   مش مضمونة على الـwindows runner، فبنفكّ الضغط بـzlib المدمج في Node. */
import { inflateRawSync } from "node:zlib";
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";

const EOCD = 0x06054b50;
const CENTRAL = 0x02014b50;

/* يرجع [{ name, data }] — المجلدات مستبعدة (الاسم بينتهي بـ /) */
export function readZip(buf) {
  if (!Buffer.isBuffer(buf)) buf = Buffer.from(buf);
  const min = Math.max(0, buf.length - 66000);
  let eocd = -1;
  for (let i = buf.length - 22; i >= min; i--) {
    if (buf.readUInt32LE(i) === EOCD) { eocd = i; break; }
  }
  if (eocd < 0) throw new Error("zip: end of central directory not found");
  const count = buf.readUInt16LE(eocd + 10);
  const cdOffset = buf.readUInt32LE(eocd + 16);

  const out = [];
  let p = cdOffset;
  for (let i = 0; i < count; i++) {
    if (buf.readUInt32LE(p) !== CENTRAL) throw new Error("zip: bad central header at " + p);
    const method = buf.readUInt16LE(p + 10);
    const compSize = buf.readUInt32LE(p + 20);
    const nameLen = buf.readUInt16LE(p + 28);
    const extraLen = buf.readUInt16LE(p + 30);
    const commentLen = buf.readUInt16LE(p + 32);
    const localOffset = buf.readUInt32LE(p + 42);
    const name = buf.toString("utf8", p + 46, p + 46 + nameLen);
    p += 46 + nameLen + extraLen + commentLen;
    if (name.endsWith("/")) continue;

    const lNameLen = buf.readUInt16LE(localOffset + 26);
    const lExtraLen = buf.readUInt16LE(localOffset + 28);
    const start = localOffset + 30 + lNameLen + lExtraLen;
    const raw = buf.subarray(start, start + compSize);
    let data;
    if (method === 0) data = Buffer.from(raw);
    else if (method === 8) data = inflateRawSync(raw);
    else throw new Error("zip: unsupported method " + method + " for " + name);
    out.push({ name, data });
  }
  return out;
}

/* أسماء الملفات جوه الحزم فيها رموز مش مسموحة على ويندوز (: * ? " < > |). بنبدّلها بـ- وقت الفك، ونفس الاستبدال في app.js و bundle.mjs عشان المسار يطابق الملف على كل الأنظمة. */ export function safePath(rel) { return String(rel).replace(/[<>:"|?*]/g, "-"); } /* بيفكّ كل حزمة zip في جذر المستودع جوه assets/ (المدخلات جوّاها بتبدأ بـ
   figures/ أو fonts/ أو assets/). الملف الموجود مش بيتكتب تاني، فإعادة البناء
   على نسخة فيها assets/ جاهزة مش بتلمس حاجة. */
export function unpackAssetZips(root) {
  let packs = 0, files = 0;
  for (const z of readdirSync(root)) {
    if (!/\.zip$/i.test(z)) continue;
    let entries;
    try { entries = readZip(readFileSync(join(root, z))); }
    catch (e) { console.warn("assets: skipped " + z + " — " + e.message); continue; }
    packs++;
    for (const e of entries) {
      let rel = e.name.replace(/\\/g, "/");
      /* _replace/ يعني «ده بديل مقصود» (نفس معنى البادئة في حزم apack-*.txt):
         بيتكتب فوق اللي قبله. من غيره الملف الموجود بيتساب زي ما هو. */
      const force = rel.startsWith("_replace/");
      if (force) rel = rel.slice("_replace/".length);
      const dest = safePath(rel.startsWith("assets/") ? rel : "assets/" + rel);
      const out = join(root, dest);
      if (!force && existsSync(out)) continue;
      mkdirSync(dirname(out), { recursive: true });
      writeFileSync(out, e.data);
      files++;
    }
  }
  console.log("assets: unpacked", files, "files from", packs, "zip packs");
  return files;
}
