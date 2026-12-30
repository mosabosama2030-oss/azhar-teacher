/* app-export.js — شاشة «التصدير ومكان البيانات»: تقول للمستخدم بالعربي البسيط فين مجلده،
   وتصدّر المستندات بضغطة، وتفتح المجلد في مستكشف الملفات. */
(function () {
  "use strict";

  var view = document.getElementById("view");
  var A = window.APP || {};
  var esc = A.esc || function (s) { return String(s == null ? "" : s); };
  var header = A.header || function () {};

  function arNum(v) {
    return String(v == null ? "" : v).replace(/[0-9]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[+d]; });
  }

  function bridge() { return window.AZHAR || null; }

  function humanDate(iso) {
    if (!iso) return "";
    var p = String(iso).split("T");
    return p[0] + (p[1] ? " — " + p[1] : "");
  }

  function viewExport() {
    header("export", "التصدير ومكان البيانات");
    var b = bridge();
    var last = null;
    try { last = b ? b.exporter.last() : null; } catch (e) { last = null; }

    var h = "";

    /* ---------- مكان البيانات ---------- */
    h += '<div class="card" style="margin-bottom:16px">' +
      '<h2 class="section" style="margin-top:0">مكان بياناتك</h2>' +
      '<p style="font-size:16px;line-height:1.9;margin:0 0 10px">' +
      'كل حاجة التطبيق بيحفظها في <strong>مجلد واحد</strong> اسمه <strong>«معلمة-الأزهر»</strong>، ' +
      'جوه مجلد <strong>«المستندات»</strong> بتاع حسابك على الجهاز.' +
      '</p>' +
      '<p class="hint" style="margin:0 0 12px">' +
      'لو حبيت تدوّر عليه بنفسك: افتح «المستندات» ← هتلاقي «معلمة-الأزهر». ' +
      'لو اتمسح بالغلط، التطبيق بيعمله تاني لوحده أول ما يتفتح، ومش بيحتاج صلاحيات مدير ولا إنترنت.' +
      '</p>' +
      '<ul class="hint" style="margin:0 0 14px;padding-inline-start:20px;line-height:2">' +
      '<li><strong>بيانات-التطبيق</strong> — تقدم البنت في الخطة والاختبارات، والسجل، والإعدادات، ونسخة من محتوى التطبيق.</li>' +
      '<li><strong>التصدير</strong> — كل مستند بيتولّد، في مجلد باسم التاريخ والوقت.</li>' +
      '<li><strong>اقرأني.txt</strong> — سطرين يشرحوا اللي جوه المجلد لو حد فتحه بعدين.</li>' +
      '</ul>' +
      '<div style="display:flex;gap:10px;flex-wrap:wrap">' +
      '<button class="primary-btn" id="open-store">افتح مجلد البيانات</button>' +
      '</div>' +
      (b ? '' : '<p class="hint" style="margin:14px 0 0;color:#8a5a2b">إنت شغّال على نسخة المتصفح (ملف HTML واحد). ' +
        'فتح المجلد والتصدير بيشتغلوا في نسخة ويندوز المثبَّتة.</p>') +
      '</div>';

    /* ---------- التصدير ---------- */
    h += '<div class="card" style="margin-bottom:16px">' +
      '<h2 class="section" style="margin-top:0">تصدير المستندات</h2>' +
      '<p style="margin:0 0 10px;line-height:1.9">' +
      'بيطلع مستند Word ومستند PDF لكل مادة، ومستند فهرس، ومستند جدول الامتحانات. ' +
      'كل سؤال وجنبه مصدره وصفحته، وكل مستند موقّع بتاريخه ومصادره.' +
      '</p>' +
      '<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">' +
      '<button class="primary-btn" id="run-export"' + (b ? '' : ' disabled') + '>صدّر المستندات دلوقتي</button>' +
      (last ? '<button class="ghost-btn dark" id="open-export">افتح مجلد آخر تصدير</button>' : '') +
      '</div>' +
      '<div id="export-status" style="margin-top:12px">' +
      (last
        ? '<p class="hint" style="margin:0">آخر تصدير: <strong>' + esc(humanDate(last.at)) + '</strong> — ' +
          arNum(last.docs) + ' مستند، ' + arNum(last.pages) + ' صفحة. ' +
          'المستندات في مجلد <strong>«التصدير»</strong> جوه مجلد البيانات، في مجلد فرعي باسم تاريخ التصدير.</p>'
        : '<p class="hint" style="margin:0">لسه مفيش تصدير على الجهاز ده.</p>') +
      '</div>' +
      '</div>';

    view.innerHTML = h;

    var openStore = document.getElementById("open-store");
    if (openStore) openStore.addEventListener("click", function () {
      if (!b) return;
      b.store.open();
    });

    var runBtn = document.getElementById("run-export");
    if (runBtn) runBtn.addEventListener("click", function () {
      if (!b) return;
      var status = document.getElementById("export-status");
      runBtn.disabled = true;
      runBtn.textContent = "بيصدّر… استنى شوية";
      status.innerHTML = '<p class="hint" style="margin:0">بنجهّز المستندات: Word و PDF لكل مادة، وبعدها الفهرس. ممكن تاخد دقيقة.</p>';
      b.exporter.run().then(function (res) {
        runBtn.disabled = false;
        runBtn.textContent = "صدّر المستندات دلوقتي";
        if (!res || !res.docs) {
          status.innerHTML = '<p class="hint" style="margin:0;color:#8a2b2b">التصدير ما كملش. جرّب تاني، ولو فضل كده ابعت لنا الرسالة اللي ظهرت.</p>';
          return;
        }
        status.innerHTML = '<p style="margin:0;line-height:1.9">' +
          '<strong>خلص التصدير.</strong> ' + arNum(res.docs) + ' مستند، ' + arNum(res.pages) + ' صفحة، ' +
          'اتحفظوا في مجلد <strong>«التصدير»</strong> جوه مجلد البيانات، في مجلد اسمه ' +
          '<span dir="ltr" style="unicode-bidi:isolate;display:inline-block"><strong>' +
          esc(humanDate(res.at).replace(" — ", "-").replace(/[: ]/g, "")) + '</strong></span>.' +
          '</p><div style="display:flex;gap:10px;margin-top:10px;flex-wrap:wrap">' +
          '<button class="ghost-btn dark" id="open-export-now">افتح المجلد</button></div>';
        var now = document.getElementById("open-export-now");
        if (now) now.addEventListener("click", function () { b.exporter.open(res.dir); });
      }).catch(function (err) {
        runBtn.disabled = false;
        runBtn.textContent = "صدّر المستندات دلوقتي";
        status.innerHTML = '<p class="hint" style="margin:0;color:#8a2b2b">حصلت مشكلة والتصدير وقف: ' +
          esc(err && err.message ? err.message : "خطأ غير معروف") + '</p>';
      });
    });

    var openExport = document.getElementById("open-export");
    if (openExport) openExport.addEventListener("click", function () {
      if (!b) return;
      b.exporter.open(last && last.dir);
    });
  }

  window.EXT = window.EXT || {};
  window.EXT.viewExport = viewExport;
})();
