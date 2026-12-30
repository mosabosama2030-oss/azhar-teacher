import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const read = (f) => readFileSync(join(root, f), "utf8");

let html = read("index.html");
html = html.replace('<link rel="stylesheet" href="styles.css">', "<style>\n" + read("styles.css") + "\n</style>");
for (const c of ["theme-1.css","theme-2.css","theme-3.css","theme-4.css"]) html = html.replace(`<link rel="stylesheet" href="${c}">`, "<style>\n" + read(c) + "\n</style>");
const scripts = ["data-config.js", "data-themes.js", "data-timetable.js", "data-subjects.js", "data-content.js", "data-lessons.js", "data-bank-a.js", "data-bank-b.js", "data-bank-c.js", "data-bank-k.js", "data-bank-d.js", "data-bank-e.js", "data-bank-f.js", "data-bank-g.js", "data-bank-h.js", "data-bank-i.js", "data-bank-j.js", "data-videos.js", "data-external.js", "data-dedupe.js", "data-items.js", "data-simple.js", "assistant.js", "app.js", "app-ext.js", "app-export.js"];
let inline = "";
for (const s of scripts) inline += "\n<script>\n" + read(s) + "\n</script>\n";
html = html.replace(/<script src="[^"]+"><\/script>\s*/g, "");
html = html.replace("</body>", inline + "</body>");

mkdirSync(join(root, "dist"), { recursive: true });
writeFileSync(join(root, "dist", "AzharTeacher-offline.html"), html, "utf8");
console.log("wrote dist/AzharTeacher-offline.html", html.length, "bytes");
