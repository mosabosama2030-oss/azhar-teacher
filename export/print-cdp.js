/* export/print-cdp.js — طابع PDF عبر Chromium (نفس محرّك الطباعة اللي Electron بيستخدمه).
   يُستخدم في الاختبار من سطر الأوامر؛ جوّه التطبيق الطبع بيحصل بـ webContents.printToPDF
   بنفس الإعدادات (A4، هوامش 18مم، طباعة الخلفية). */
"use strict";

var { spawn } = require("child_process");
var fs = require("fs");
var os = require("os");
var path = require("path");

var A4 = { paperWidth: 8.27, paperHeight: 11.69, margin: 0.7087 };

function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

function Cdp(ws) {
  this.ws = ws; this.id = 0; this.pending = {};
  var self = this;
  ws.addEventListener("message", function (ev) {
    var msg = JSON.parse(ev.data);
    if (msg.id && self.pending[msg.id]) {
      var p = self.pending[msg.id];
      delete self.pending[msg.id];
      if (msg.error) p.reject(new Error(msg.error.message)); else p.resolve(msg.result);
    }
  });
}
Cdp.prototype.send = function (method, params, sessionId) {
  var id = ++this.id;
  var payload = { id: id, method: method, params: params || {} };
  if (sessionId) payload.sessionId = sessionId;
  var self = this;
  return new Promise(function (resolve, reject) {
    self.pending[id] = { resolve: resolve, reject: reject };
    self.ws.send(JSON.stringify(payload));
  });
};

function connect(url) {
  return new Promise(function (resolve, reject) {
    var ws = new WebSocket(url);
    ws.addEventListener("open", function () { resolve(new Cdp(ws)); });
    ws.addEventListener("error", function (e) { reject(new Error("ws error: " + (e.message || "unknown"))); });
  });
}

async function start(chromePath, port) {
  port = port || 9333;
  var userDir = fs.mkdtempSync(path.join(os.tmpdir(), "azhar-chrome-"));
  var proc = spawn(chromePath, [
    "--headless=new", "--disable-gpu", "--no-sandbox", "--disable-dev-shm-usage",
    "--hide-scrollbars", "--font-render-hinting=none",
    "--remote-debugging-port=" + port,
    "--user-data-dir=" + userDir,
    "about:blank"
  ], { stdio: ["ignore", "pipe", "pipe"] });
  var versionUrl = "http://127.0.0.1:" + port + "/json/version";
  for (var i = 0; i < 100; i++) {
    try {
      var r = await fetch(versionUrl);
      if (r.ok) {
        var info = await r.json();
        var cdp = await connect(info.webSocketDebuggerUrl);
        return { proc: proc, cdp: cdp, userDir: userDir, port: port };
      }
    } catch (e) { /* لسه بيقوم */ }
    await sleep(120);
  }
  throw new Error("Chromium لم يفتح منفذ التنقيح");
}

async function printFile(browser, htmlPath, opts) {
  opts = opts || {};
  var cdp = browser.cdp;
  var fileUrl = "file://" + encodeURI(htmlPath);
  var t = await cdp.send("Target.createTarget", { url: "about:blank" });
  var att = await cdp.send("Target.attachToTarget", { targetId: t.targetId, flatten: true });
  var sid = att.sessionId;
  try {
    await cdp.send("Page.enable", {}, sid);
    await cdp.send("Runtime.enable", {}, sid);
    await cdp.send("Page.navigate", { url: fileUrl }, sid);
    var ready = false, pages = null;
    for (var i = 0; i < 200; i++) {
      var res = await cdp.send("Runtime.evaluate", {
        expression: "(window.__ready===true)?String(window.__pages):''", returnByValue: true
      }, sid);
      var v = res && res.result && res.result.value;
      if (v) { ready = true; pages = parseInt(v, 10) || null; break; }
      await sleep(80);
    }
    if (!ready) throw new Error("الصفحة ما خلصتش تقسيم: " + htmlPath);
    var pdf = await cdp.send("Page.printToPDF", {
      paperWidth: A4.paperWidth, paperHeight: A4.paperHeight,
      marginTop: A4.margin, marginBottom: A4.margin, marginLeft: A4.margin, marginRight: A4.margin,
      printBackground: true, preferCSSPageSize: false, scale: 1
    }, sid);
    return { buffer: Buffer.from(pdf.data, "base64"), pages: pages };
  } finally {
    try { await cdp.send("Target.closeTarget", { targetId: t.targetId }); } catch (e) {}
  }
}

async function stop(browser) {
  try { browser.cdp.ws.close(); } catch (e) {}
  try { browser.proc.kill("SIGKILL"); } catch (e) {}
  try { fs.rmSync(browser.userDir, { recursive: true, force: true }); } catch (e) {}
}

module.exports = { start: start, printFile: printFile, stop: stop, A4: A4 };
