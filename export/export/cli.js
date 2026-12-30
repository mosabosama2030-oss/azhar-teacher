/* export/cli.js — تشغيل التصدير من سطر الأوامر (للاختبار والتحقق، ونفس المسار اللي التطبيق بيستخدمه).
   مثال: node export/cli.js --out /tmp/azhar-export --chrome /usr/bin/google-chrome */
"use strict";

var path = require("path");
var B = require("./build.js");
var CDP = require("./print-cdp.js");

function arg(name, dflt) {
  var i = process.argv.indexOf("--" + name);
  return i > 0 && process.argv[i + 1] ? process.argv[i + 1] : dflt;
}

(async function () {
  var out = arg("out", path.join(process.cwd(), "export-out"));
  var chrome = arg("chrome", "google-chrome");
  var browser = await CDP.start(chrome, parseInt(arg("port", "9333"), 10));
  try {
    var res = await B.buildAll({
      appRoot: path.resolve(__dirname, ".."),
      outDir: out,
      now: new Date(),
      agentName: "وكيل التخزين",
      printPdf: function (htmlPath) { return CDP.printFile(browser, htmlPath); },
      onProgress: function (p) { if (p.stage === "docx") process.stderr.write("· " + p.i + "/" + p.n + " " + p.title + "\n"); }
    });
    console.log(JSON.stringify({
      dir: res.dir,
      docs: res.docs.length,
      totals: res.model.totals,
      fingerprint: res.model.meta.fingerprint,
      pages: res.docs.reduce(function (n, d) { return n + (d.pages || 0); }, 0),
      files: res.docs.map(function (d) { return { folder: d.folder, pages: d.pages, bytes: d.bytes }; })
    }, null, 1));
  } finally {
    await CDP.stop(browser);
  }
})().catch(function (e) { console.error("FAILED:", e && e.stack || e); process.exit(1); });
