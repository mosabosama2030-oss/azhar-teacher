/* export/load-data.js — يحمّل ملفات بيانات التطبيق (data-*.js) في سياق Node
   بنفس ترتيب index.html، عشان التصدير يقرأ نفس اللي التطبيق بيقرأه بالظبط. */
"use strict";

var fs = require("fs");
var path = require("path");
var vm = require("vm");

function dataFilesFromIndex(rootDir) {
  var html = fs.readFileSync(path.join(rootDir, "index.html"), "utf8");
  var out = [];
  var re = /<script\s+src="([^"]+)"/g, m;
  while ((m = re.exec(html))) {
    if (/^data-.*\.js$/.test(m[1]) && out.indexOf(m[1]) < 0) out.push(m[1]);
  }
  return out;
}

function loadAppData(rootDir, explicitOrder) {
  var order = explicitOrder || dataFilesFromIndex(rootDir);
  /* في المتصفح خصائص window بتظهر كمتغيرات عامة (data-content.js بيكتب OUTLINE.x مثلًا)،
     فالمخزن واحد: خصائص window هي نفسها المتغيرات العامة. */
  var win = { console: { log: function () {}, warn: function () {}, error: function () {} } };
  var proxy = new Proxy(win, {
    get: function (t, p) { if (p in t) return t[p]; return globalThis[p]; },
    set: function (t, p, v) { t[p] = v; return true; },
    has: function (t, p) { return (p in t) || (p in globalThis); }
  });
  win.window = proxy;
  win.globalThis = proxy;
  vm.createContext(proxy);
  order.forEach(function (f) {
    var p = path.join(rootDir, f);
    if (!fs.existsSync(p)) return;
    vm.runInContext(fs.readFileSync(p, "utf8"), proxy, { filename: f });
  });
  return { window: win, files: order };
}

module.exports = { loadAppData: loadAppData, dataFilesFromIndex: dataFilesFromIndex };
