/* bridge-figures.js
   يُحمَّل بعد graphics-science.js وقبل app.js.
   يبني window.FIGURES بمفاتيح التطبيق، كل مفتاح مصفوفة بالشكل اللي figureList() بيقراه:
   [{src, caption, page, ar}] — src هو الحقل الإلزامي الوحيد.
   المعرّفات: الأشكال lNfNN (vNfNN ملك وكيل الفيديو)، والصور بأسماء صفحاتها. */
(function (root) {
  var S = root.SCI;
  if (!S) { if (root.console) root.console.warn('bridge-figures: SCI غير محمّل'); return; }

  /* درس الحزمة -> مفتاح التطبيق (من جدول الوالد بأرقام الصفحات) */
  var APPKEY = {1: 'science:0:0', 2: 'science:0:1', 3: 'science:0:2',
                4: 'science:1:0', 5: 'science:1:1', 6: 'science:1:2',
                7: 'science:2:0', 8: 'science:2:1', 9: 'science:3:0', 10: 'science:3:1'};

  /* النماذج الأولية u1s*: مستبعدة باتفاق مع الوالد، ملفاتها باقية على القرص */
  var SKIP = {u1s01: 1, u1s02: 1, u1s03: 1, u1s05: 1, u1s10: 1};

  var BY = root.FIGURES = root.FIGURES || {};
  var IDS = root.FIGURE_IDS = root.FIGURE_IDS || {};
  var INDEX = root.FIGURE_INDEX = root.FIGURE_INDEX || {};

  function assetBase() {
    var b = ((S.base && S.base()) || '').replace(/\/+$/, '');
    if (!b) return 'assets/';
    return /(^|\/)assets$/.test(b) ? b + '/' : b + '/assets/';
  }

  function lessonOf(id) {
    var m = /^l(\d+)/.exec(id);
    if (m) return +m[1];
    if (id === 'op-u1' || id === 'op-l1') return 1;
    if (id === 'op-l2') return 2;
    if (id === 'op-l3') return 3;
    return 0;
  }

  function orderOf(id) {
    if (id === 'op-u1') return -2;
    if (/^op-/.test(id)) return -1;
    var p = S.PHOTOS[id], m = /(\d+)[a-z]?$/.exec(id);
    if (p && typeof p.fig === 'number') return p.fig;
    return m ? +m[1] : 999;
  }

  function item(id) {
    var base = assetBase(), f = S.FIGS[id], p = S.PHOTOS[id], o, pg, m;
    if (f) {
      o = {src: base + 'figures/' + id + '.svg', caption: f.t || id, ar: ''};
      if (f.pg) o.page = f.pg;
      return o;
    }
    if (p) {
      m = /^l\d+p(\d+)/.exec(id);
      o = {src: base + 'photos/' + id + '.webp', caption: p.t || id, ar: ''};
      pg = p.pg || (m ? +m[1] : 0);
      if (pg) o.page = pg;
      return o;
    }
    return null;
  }

  function build() {
    var all = [], groups = {}, id, i, n, key, k0;
    for (k0 in BY) if (BY.hasOwnProperty(k0)) delete BY[k0];
    for (k0 in IDS) if (IDS.hasOwnProperty(k0)) delete IDS[k0];
    for (id in S.FIGS) if (S.FIGS.hasOwnProperty(id) && !SKIP[id]) all.push(id);
    for (id in S.PHOTOS) if (S.PHOTOS.hasOwnProperty(id) && !SKIP[id]) all.push(id);

    for (i = 0; i < all.length; i++) {
      n = lessonOf(all[i]);
      (groups[n] = groups[n] || []).push(all[i]);
    }

    INDEX = root.FIGURE_INDEX = {};
    for (key in groups) if (groups.hasOwnProperty(key)) {
      n = +key;
      var list = groups[key].sort(function (a, b) {
        var d = orderOf(a) - orderOf(b);
        return d !== 0 ? d : (a < b ? -1 : 1);
      });
      var arr = [], ids = [], seen = {};
      for (i = 0; i < list.length; i++) {
        if (seen[list[i]]) continue;
        seen[list[i]] = 1;
        var it = item(list[i]);
        if (!it) continue;
        if (seen[it.src]) continue;      /* نفس الملف مرتين = عنصر واحد */
        seen[it.src] = 1;
        arr.push(it);
        ids.push(list[i]);
        INDEX[list[i]] = it;
      }
      var appKey = APPKEY[n];
      if (appKey) {
        BY[appKey] = arr;                /* استبدال، مش إضافة */
        IDS[appKey] = ids;
      }
    }
    return BY;
  }

  S.assetBase = assetBase;
  S.figureList = function (key) { return BY[key] || null; };
  S.figuresByLesson = BY;
  S.lessonIds = IDS;
  S.figureIndex = INDEX;
  S.rebuildFigures = build;

  build();
  /* بعد تحميل app.js أعد البناء فوق أي دمج عمله التطبيق على نفس المفاتيح */
  if (root.document && root.document.addEventListener) {
    root.document.addEventListener('DOMContentLoaded', function () { build(); });
  }
  if (root.setTimeout) root.setTimeout(build, 0);
})(typeof window !== 'undefined' ? window : this);
