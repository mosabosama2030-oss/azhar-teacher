/* preload.js — الجسر الوحيد بين واجهة التطبيق (بدون صلاحيات) وبين الملفات في العملية الرئيسية.
   الواجهة ما بتشوفش مسار ملفات ولا fs؛ بتطلب «اقرأ/اكتب/صدّر/افتح المجلد» وخلاص. */
"use strict";

var electron = require("electron");
var contextBridge = electron.contextBridge;
var ipcRenderer = electron.ipcRenderer;

contextBridge.exposeInMainWorld("AZHAR", {
  store: {
    /* مسار مجلد التطبيق (يُستخدم للعرض والنسخ فقط) */
    root: function () { return ipcRenderer.sendSync("store:root"); },
    /* حالة التطبيق المحفوظة على القرص (تقدم/إعدادات/سجل) */
    read: function () { return ipcRenderer.sendSync("store:read"); },
    write: function (state) { ipcRenderer.send("store:write", state); },
    open: function () { return ipcRenderer.invoke("store:open"); },
    exists: function () { return ipcRenderer.sendSync("store:exists"); }
  },
  exporter: {
    run: function () { return ipcRenderer.invoke("export:run"); },
    open: function (dir) { return ipcRenderer.invoke("export:open", dir); },
    last: function () { return ipcRenderer.sendSync("export:last"); }
  },
  info: {
    version: function () { return ipcRenderer.sendSync("app:version"); },
    platform: function () { return process.platform; }
  }
});
