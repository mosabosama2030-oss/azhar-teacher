/* main.js — العملية الرئيسية: نافذة التطبيق + مجلد البيانات الواحد + التصدير.
   التطبيق أوفلاين بالكامل: مفيش أي طلب شبكة، وكل الملفات تحت بروفايل المستخدم. */
"use strict";

var electron = require("electron");
var app = electron.app;
var BrowserWindow = electron.BrowserWindow;
var Menu = electron.Menu;
var shell = electron.shell;
var ipcMain = electron.ipcMain;

var path = require("path");
var fs = require("fs");
var os = require("os");

var STORE = require("./export/store.js");
var BUILD = require("./export/build.js");

var AGENT_NAME = "وكيل التخزين";
var storeRoot = null;
var lastExport = null;

/* ---------- مجلد التطبيق ---------- */
function documentsDir() {
  try {
    var d = app.getPath("documents");
    if (d) return d;
  } catch (e) {}
  return path.join(os.homedir(), "Documents");
}

function initStore() {
  storeRoot = STORE.defaultRoot(documentsDir());
  try {
    STORE.ensureTree(storeRoot, app.getVersion());
  } catch (e) {
    /* لو Documents مش متاح لأي سبب: نرجع لمجلد المستخدم نفسه */
    storeRoot = path.join(os.homedir(), STORE.ROOT_NAME);
    try { STORE.ensureTree(storeRoot, app.getVersion()); } catch (e2) {}
  }
  return storeRoot;
}

/* ---------- الطباعة إلى PDF ---------- */
function printHtmlToPdf(htmlPath) {
  return new Promise(function (resolve, reject) {
    var win = new BrowserWindow({
      show: false,
      webPreferences: { sandbox: true, contextIsolation: true, nodeIntegration: false, javascript: true }
    });
    var done = false;
    function finish(err, res) {
      if (done) return;
      done = true;
      try { win.destroy(); } catch (e) {}
      if (err) reject(err); else resolve(res);
    }
    win.loadFile(htmlPath);
    win.webContents.once("did-finish-load", function () {
      /* ننتظر سكربت التقسيم جوّه الصفحة */
      win.webContents.executeJavaScript(
        "new Promise(function(res){var n=0;var t=setInterval(function(){if(window.__ready){clearInterval(t);res(window.__pages||0);}else if(++n>600){clearInterval(t);res(-1);}},50);})"
      ).then(function (pages) {
        if (pages === -1) return finish(new Error("الصفحة ما خلصتش تقسيم"));
        win.webContents.printToPDF({
          pageSize: "A4",
          printBackground: true,
          margins: { marginType: "custom", top: 0.7087, bottom: 0.7087, left: 0.7087, right: 0.7087 }
        }).then(function (buf) {
          finish(null, { buffer: buf, pages: pages });
        }).catch(finish);
      }).catch(finish);
    });
    win.webContents.once("did-fail-load", function (e, code, desc) {
      finish(new Error("فشل تحميل صفحة الطباعة: " + desc));
    });
  });
}

/* ---------- IPC ---------- */
function wireIpc() {
  ipcMain.on("store:root", function (e) { e.returnValue = storeRoot; });
  ipcMain.on("store:exists", function (e) { e.returnValue = !!(storeRoot && fs.existsSync(storeRoot)); });
  ipcMain.on("app:version", function (e) { e.returnValue = app.getVersion(); });
  ipcMain.on("export:last", function (e) { e.returnValue = lastExport; });
  ipcMain.on("store:read", function (e) {
    var st = STORE.readState(storeRoot);
    e.returnValue = st;
  });
  ipcMain.on("store:write", function (e, state) {
    try { STORE.writeState(storeRoot, state); } catch (err) {}
  });
  ipcMain.handle("store:open", function () {
    if (!storeRoot) return { ok: false };
    if (!fs.existsSync(storeRoot)) STORE.ensureTree(storeRoot, app.getVersion());
    shell.openPath(storeRoot);
    return { ok: true, path: storeRoot };
  });
  ipcMain.handle("export:run", async function () {
    var dir = STORE.newRunDir(storeRoot, new Date());
    var res = await BUILD.buildAll({
      appRoot: __dirname,
      outDir: dir,
      now: new Date(),
      agentName: AGENT_NAME,
      printPdf: printHtmlToPdf,
      sourceDocs: ["خلاصة-الفيديوهات (ملف المصدر)", "INVENTORY (ملف المصادر)"]
    });
    /* نسخة من محتوى التطبيق مع كل تصدير: لو المجلد اتنقل، المحتوى يفضل معاه */
    try {
      STORE.writeSnapshot(storeRoot, {
        appVersion: app.getVersion(),
        generatedAt: res.model.meta.generatedAt,
        fingerprint: res.model.meta.fingerprint,
        totals: res.model.totals,
        subjects: res.model.subjects.map(function (s) {
          return { id: s.id, name: s.name, counts: s.counts, books: s.books };
        })
      });
    } catch (e) {}
    lastExport = {
      dir: dir,
      at: res.model.meta.generatedAt,
      docs: res.docs.length,
      pages: res.docs.reduce(function (n, d) { return n + (d.pages || 0); }, 0),
      totals: res.model.totals
    };
    return lastExport;
  });
  ipcMain.handle("export:open", function (e, dir) {
    var target = dir || (lastExport && lastExport.dir) || path.join(storeRoot, STORE.OUT_DIR);
    shell.openPath(target);
    return { ok: true, path: target };
  });
}

/* ---------- النافذة ---------- */
function createWindow() {
  var win = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 960,
    minHeight: 620,
    backgroundColor: "#f7f4ec",
    title: "معلمة الأزهر — الصف الثالث الإعدادي",
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false
    }
  });

  Menu.setApplicationMenu(null);
  win.loadFile(path.join(__dirname, "index.html"));

  win.webContents.setWindowOpenHandler(function (o) {
    if (/^https?:\/\//i.test(o.url)) shell.openExternal(o.url);
    return { action: "deny" };
  });
  win.webContents.on("will-navigate", function (e, url) {
    if (!url.startsWith("file://")) e.preventDefault();
  });
  win.webContents.on("before-input-event", function (e, input) {
    if (input.key === "F11") {
      win.setFullScreen(!win.isFullScreen());
      e.preventDefault();
    }
  });
}

app.whenReady().then(function () {
  initStore();
  wireIpc();
  createWindow();
  app.on("activate", function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});
app.on("window-all-closed", function () { if (process.platform !== "darwin") app.quit(); });
