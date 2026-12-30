/* speech.js — قراءة السؤال والإجابة بصوت عالي (قراءة نصية، أوفلاين)
   ------------------------------------------------------------------
   العقد مع التطبيق:
     • الشاشات بتحط الزر بـ AZHAR_SPEECH.btn(kind, text, label) جوه الـHTML بتاعها.
     • الضغط بيتلقّط هنا (مستمع واحد على document) — مفيش ربط لكل شاشة.
     • الصوت والمستوى والكتم والسرعة بتتقرأ من نفس الإعدادات المحفوظة مع التقدم
       (نفس مفتاح التخزين azhar-teacher-v1 اللي app.js بيكتب فيه).
     • المحرك: Web Speech API بتاع ويندوز (أصوات SAPI/OneCore المثبتة على الجهاز)،
       فالقراءة شغالة بلا إنترنت. لو مفيش صوت عربي مثبّت، مفيش كلام — وبنقول
       للمستخدم بالعربي إيه اللي ناقص وإزاي يتثبت، بدل ما الزر يبان ميت.
   ------------------------------------------------------------------ */
(function () {
  "use strict";

  var STORE_KEY = "azhar-teacher-v1";
  var DEFAULT_VOLUME = 80;          /* نفس الافتراضي بتاع الإعدادات (٠–١٠٠) */
  var CHUNK_MAX = 170;              /* كروم بيقطع النص الطويل في نطق واحد */

  var registry = {};                /* id → النص المطلوب نطقه */
  var seq = 0;
  var token = 0;                    /* كل say() بيزوّد التوكن، فأي كلام قديم يتلغي */
  var speaking = false;
  var activeBtn = null;
  var lastError = "";
  var lastSaid = "";
  var lastChunks = 0;
  var noticeTimer = null;

  var synth = (typeof window !== "undefined" && window.speechSynthesis) ? window.speechSynthesis : null;

  /* ---------- الإعدادات المحفوظة ---------- */
  function readStore() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY) || "{}") || {}; } catch (e) { return {}; }
  }
  function settings() { var d = readStore(); return (d && d.settings) || {}; }
  /* المستوى الفعلي لنوع الصوت = المستوى العام × مستوى النوع (AZHAR_AUDIO في data-themes.js) */
  function volumeFor(kind) {
    var A = window.AZHAR_AUDIO;
    if (A && typeof A.level === "function") return A.level(kind);
    var v = settings().volume;
    if (typeof v !== "number" || isNaN(v)) return DEFAULT_VOLUME / 100;
    if (v > 1) v = v / 100;                 /* الإعدادات بتكتب ٠–١٠٠ */
    return Math.max(0, Math.min(1, v));
  }
  function isMuted() {
    var s = settings();
    return s.mute === true || s.sound === false || s.muted === true;
  }
  function kindOn(kind) {
    var A = window.AZHAR_AUDIO;
    if (A && typeof A.on === "function") return A.on(kind);
    return !isMuted();
  }
  /* الافتراضي أسرع من نطق ويندوز العادي: ١٫٣× (المستخدم قال إن الصوت بطيء) */
  function rate() {
    var r = Number(settings().voiceRate);
    return (isFinite(r) && r >= 0.6 && r <= 2) ? r : 1.3;
  }

  /* ---------- الأصوات المتاحة على الجهاز ---------- */
  function voices() {
    try { return synth ? (synth.getVoices() || []) : []; } catch (e) { return []; }
  }
  function arabicVoices() {
    var all = voices(), out = [], i;
    for (i = 0; i < all.length; i++) if (/^ar(\b|[-_])/i.test(all[i].lang || "")) out.push(all[i]);
    return out;
  }
  function pickVoice() {
    var ar = arabicVoices(), want = settings().voiceId, i;
    if (want && want !== "auto") {
      for (i = 0; i < ar.length; i++) {
        if (ar[i].voiceURI === want || ar[i].name === want) return ar[i];
      }
    }
    for (i = 0; i < ar.length; i++) if (/^ar[-_]eg/i.test(ar[i].lang || "")) return ar[i];
    return ar[0] || null;
  }
  var bootAt = Date.now();
  function status() {
    if (!synth) return "unsupported";
    if (!voices().length) {
      /* أصوات الجهاز بتوصل بعد لحظة من التحميل. لو ما وصلتش خالص، ده «مفيش صوت»،
         مش «بنستنى» — وإلا الكارت يفضل يقول «بندوّر» على طول. */
      return (Date.now() - bootAt) < 3000 ? "loading" : "no-arabic-voice";
    }
    return pickVoice() ? "ok" : "no-arabic-voice";
  }

  /* ---------- تقطيع النص ---------- */
  function chunkText(text) {
    var clean = String(text == null ? "" : text)
      .replace(/[\u200e\u200f\u202a-\u202e]/g, "")   /* علامات اتجاه مخفية: مش بتتنطق */
      .replace(/[\r\n\t]+/g, " ")
      .replace(/\s{2,}/g, " ")
      .trim();
    if (!clean) return [];
    var marks = ".!?؟؛:،…", out = [], cur = "", words = clean.split(" "), i, w;
    for (i = 0; i < words.length; i++) {
      w = words[i];
      if (cur && (cur.length + w.length + 1) > CHUNK_MAX) { out.push(cur); cur = ""; }
      cur = cur ? cur + " " + w : w;
      if (marks.indexOf(w.charAt(w.length - 1)) >= 0 && cur.length > 60) { out.push(cur); cur = ""; }
    }
    if (cur) out.push(cur);
    return out;
  }

  /* ---------- النطق ---------- */
  function setActive(btn) {
    if (activeBtn && activeBtn !== btn) {
      activeBtn.classList.remove("is-on");
      var tx = activeBtn.querySelector(".azh-speak-tx");
      if (tx) tx.textContent = activeBtn.getAttribute("data-label") || "اقرأ";
    }
    activeBtn = btn || null;
    if (activeBtn) {
      activeBtn.classList.add("is-on");
      var t2 = activeBtn.querySelector(".azh-speak-tx");
      if (t2) t2.textContent = "إيقاف";
    }
  }

  function stop() {
    token++;
    speaking = false;
    try { if (synth) synth.cancel(); } catch (e) {}
    setActive(null);
  }

  function finish(tk, cb) {
    if (tk !== token) return;
    speaking = false;
    setActive(null);
    if (typeof cb === "function") { try { cb(); } catch (e) {} }
  }

  function speakChunks(list, tk, cb, levelKind) {
    if (tk !== token) return;
    if (!list.length) { finish(tk, cb); return; }
    levelKind = levelKind || "q";
    var text = list.shift();
    var v = pickVoice();
    var u;
    try { u = new SpeechSynthesisUtterance(text); }
    catch (e) { lastError = "utterance-failed"; finish(tk, cb); return; }
    if (v) { u.voice = v; u.lang = v.lang || "ar-EG"; }
    else { u.lang = "ar-EG"; }
    u.volume = volumeFor(levelKind);
    u.rate = rate();
    u.pitch = 1;
    u.onend = function () { speakChunks(list, tk, cb, levelKind); };
    u.onerror = function (ev) {
      lastError = (ev && (ev.error || ev.name)) || "error";
      /* "interrupted"/"canceled" مش أخطاء حقيقية: ده إحنا اللي وقفناه */
      if (lastError === "interrupted" || lastError === "canceled") { finish(tk, cb); return; }
      finish(tk, cb);
    };
    speaking = true;
    try { synth.speak(u); }
    catch (e) { lastError = "speak-failed"; finish(tk, cb); }
  }

  function say(text, opts) {
    opts = opts || {};
    lastError = "";
    lastSaid = String(text == null ? "" : text);
    if (!synth) { lastError = "unsupported"; notice("unsupported"); return { ok: false, why: "unsupported" }; }
    if (!lastSaid.trim()) { lastError = "empty"; return { ok: false, why: "empty" }; }
    var kind = opts.kind === "a" ? "a" : "q";
    if (isMuted()) { lastError = "muted"; notice("muted"); return { ok: false, why: "muted" }; }
    if (!kindOn(kind)) {
      lastError = "kind-off";
      notice(kind === "a" ? "off-answer" : "off-question");
      return { ok: false, why: "kind-off" };
    }
    if (volumeFor(kind) <= 0) { lastError = "silent"; notice("silent"); return { ok: false, why: "silent" }; }
    var v = pickVoice();
    if (!v) {
      lastError = "no-arabic-voice";
      notice(voices().length ? "no-arabic-voice" : "loading");
      return { ok: false, why: voices().length ? "no-arabic-voice" : "loading" };
    }
    stop();                                   /* كلام واحد في المرة */
    try { if (window.AZHAR_VOICE && window.AZHAR_VOICE.stop) window.AZHAR_VOICE.stop(); } catch (e) {}
    var tk = ++token;
    var list = chunkText(lastSaid);
    lastChunks = list.length;
    if (opts.btn) setActive(opts.btn);
    speakChunks(list, tk, opts.onend, kind);
    return { ok: true, voice: v.name, lang: v.lang, chunks: list.length, volume: volumeFor(kind), rate: rate(), kind: kind };
  }

  /* ---------- تنبيه قصير فوق الشاشة ---------- */
  var NOTES = {
    muted: "الصوت مكتوم من الإعدادات. افتح الإعدادات › الصوت وشيل «كتم كل الأصوات».",
    "off-question": "قراءة السؤال موقوفة من الإعدادات › الصوت. شغّلها عشان الزر يقرأ.",
    "off-answer": "قراءة الإجابة موقوفة من الإعدادات › الصوت. شغّلها عشان الزر يقرأ.",
    silent: "مستوى القراءة صفر. علّي «قراءة السؤال» أو المستوى العام من الإعدادات › الصوت.",
    "no-arabic-voice": "مفيش صوت عربي مثبّت على الجهاز. من إعدادات ويندوز: الوقت واللغة › الكلام › إضافة أصوات › العربية (مصر). الخطوات كاملة في الإعدادات › الصوت.",
    loading: "لسه بندوّر على أصوات الجهاز. جرّب تاني بعد لحظة.",
    unsupported: "النسخة دي مش بتدعم قراءة النص بصوت."
  };
  function notice(why) {
    var msg = NOTES[why] || "مش قادر يقرأ دلوقتي.";
    var host = document.getElementById("view") || document.body;
    var old = document.querySelector(".azh-speak-note");
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var el = document.createElement("div");
    el.className = "azh-speak-note";
    el.setAttribute("role", "status");
    el.textContent = msg;
    host.insertBefore(el, host.firstChild);
    if (noticeTimer) clearTimeout(noticeTimer);
    noticeTimer = setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 9000);
  }

  /* ---------- الزر ---------- */
  function btn(kind, text, label) {
    var id = "spk" + (++seq);
    registry[id] = String(text == null ? "" : text);
    var lab = label || (kind === "a" ? "اقرأ الإجابة" : "اقرأ السؤال");
    return '<button type="button" class="azh-speak azh-speak-' + kind + '" data-speak="' + id +
      '" data-kind="' + (kind === "a" ? "a" : "q") + '" data-label="' + lab + '" title="' + lab + '">' +
      '<span class="azh-speak-ic" aria-hidden="true">\uD83D\uDD0A</span>' +
      '<span class="azh-speak-tx">' + lab + '</span></button>';
  }

  document.addEventListener("click", function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var b = t.closest("[data-speak]");
    if (!b) return;
    e.preventDefault();
    e.stopPropagation();
    if (activeBtn === b && speaking) { stop(); return; }
    var id = b.getAttribute("data-speak");
    var r = say(registry[id] || "", { btn: b, kind: b.getAttribute("data-kind") || "q" });
    if (!r.ok) setActive(null);
  }, true);

  /* الخروج من الشاشة بيوقف الكلام — السؤال اللي راح مش يتقرأ فوق الجديد */
  window.addEventListener("hashchange", function () { if (speaking) stop(); });

  /* أصوات ويندوز بتوصل متأخرة أول مرة، والحالة في الإعدادات بتتغير معاها */
  if (synth) {
    try {
      synth.addEventListener("voiceschanged", function () {
        var el = document.querySelector("[data-voice-status]");
        if (el) el.innerHTML = statusHTML();
      });
    } catch (e) { /* بعض الإصدارات بلا addEventListener على speechSynthesis */ }
    try { voices(); } catch (e) {}
  }

  /* ---------- كارت الإعدادات ---------- */
  function statusHTML() {
    var s = status(), ar = arabicVoices(), i, line;
    if (s === "ok") {
      line = '<span class="azh-speak-ok">✓ القراءة جاهزة</span> — الصوت العربي المثبّت على الجهاز: ' +
        '<strong>' + esc(ar.map(function (v) { return v.name; }).join("، ")) + '</strong>';
    } else if (s === "loading") {
      line = '<span class="azh-speak-warn">…</span> بندوّر على أصوات الجهاز دلوقتي.';
    } else if (s === "no-arabic-voice") {
      line = '<span class="azh-speak-bad">✕ مفيش صوت عربي مثبّت على الجهاز</span> — عشان زر «اقرأ السؤال» ينطق، ' +
        'لازم صوت عربي في ويندوز. من <strong>إعدادات ويندوز › الوقت واللغة › الكلام</strong>: ' +
        '«إضافة أصوات» ثم <strong>العربية (مصر)</strong> — بينزل مرة واحدة بالإنترنت، وبعد كده بيشتغل أوفلاين. ' +
        'أقرب صوت عربي في ويندوز ١٠ اسمه «هدى».';
    } else {
      line = '<span class="azh-speak-bad">✕ النسخة دي مش بتدعم قراءة النص بصوت</span>';
    }
    var sel = '<select data-voice-pick style="padding:8px;border-radius:8px;max-width:100%">' +
      '<option value="auto"' + ((settings().voiceId || "auto") === "auto" ? " selected" : "") + '>تلقائي (أفضل صوت عربي)</option>';
    for (i = 0; i < ar.length; i++) {
      var v = ar[i], val = v.voiceURI || v.name;
      sel += '<option value="' + esc(val) + '"' + (settings().voiceId === val ? " selected" : "") + '>' +
        esc(v.name + " — " + v.lang) + '</option>';
    }
    sel += '</select>';
    return '<div class="azh-speak-line" data-voice-status>' + line + '</div>' +
      (ar.length ? '<div class="azh-speak-pick"><strong>الصوت المستخدم</strong>' + sel + '</div>' : '') +
      '<div class="azh-speak-test"><button type="button" class="ghost-btn dark" data-speak-test="1">اختبر الصوت</button>' +
      '<span class="hint">بيقرى سؤال حقيقي قصير، وبعدها يقولك الصوت والسرعة والمدة.</span></div>' +
      '<div class="azh-speak-result" data-speak-result hidden></div>';
  }

  /* ---------- اختبر الصوت: نطق حقيقي + تقرير بالعربي تحت الزر ---------- */
  var TEST_TEXT = "أي المجموعات التالية كلها من أدوات النداء؟ يا، أيا، هيا، أي، الهمزة.";
  function arNum(n) { return String(n).replace(/[0-9]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[+d]; }); }
  function arRate(r) { return arNum(String(r).replace(".", "٫")) + "×"; }
  function arPct(v) { return arNum(Math.round(v * 100)) + "٪"; }

  function paintResult(box, info) {
    if (!box) return;
    box.hidden = false;
    var h = "";
    if (info.pending) {
      h = '<div class="azh-speak-res-line">… جاري النطق بصوت <strong>' + esc(info.voice) + '</strong> — السرعة ' + arRate(info.rate) + '</div>';
      box.innerHTML = h;
      return;
    }
    if (info.ok) {
      var secs = (info.ms / 1000);
      h = '<div class="azh-speak-res-ok">✓ الصوت طلع</div>' +
        '<div class="azh-speak-res-line">الصوت: <strong>' + esc(info.voice || "—") + '</strong> (' + esc(info.lang || "—") + ')</div>' +
        '<div class="azh-speak-res-line">السرعة: <strong>' + arRate(info.rate) + '</strong> · المستوى: <strong>' + arPct(info.volume) + '</strong></div>' +
        '<div class="azh-speak-res-line">مدة الجملة: <strong>' + arNum(secs.toFixed(1)).replace(".", "٫") + ' ثانية</strong> (' + arNum(String(info.chars)) + ' حرف)</div>' +
        (secs > 6 ? '<div class="azh-speak-res-tip">لو حسّيتها بطيئة، اختار سرعة أعلى من «سرعة قراءة النص» فوق.</div>' : '');
    } else if (info.why === "muted") {
      h = '<div class="azh-speak-res-bad">✕ مفيش صوت لأن كل الأصوات مكتومة</div>' +
        '<div class="azh-speak-res-line">شيل «كتم كل الأصوات» من فوق وجرّب تاني.</div>';
    } else if (info.why === "no-arabic-voice" || info.why === "loading") {
      h = '<div class="azh-speak-res-bad">✕ مفيش صوت عربي على الجهاز، فمفيش نطق</div>' +
        '<div class="azh-speak-res-line">١) إعدادات ويندوز › الوقت واللغة › الكلام.</div>' +
        '<div class="azh-speak-res-line">٢) «إضافة أصوات» ثم <strong>العربية (مصر)</strong> واختار «إضافة».</div>' +
        '<div class="azh-speak-res-line">٣) استنى التحميل (مرة واحدة بالإنترنت)، وبعدها القراءة بتشتغل أوفلاين.</div>' +
        '<div class="azh-speak-res-line">أقرب صوت عربي في ويندوز ١٠ اسمه «هدى».</div>';
    } else if (info.why === "kind-off") {
      h = '<div class="azh-speak-res-bad">✕ قراءة السؤال موقوفة من الإعدادات</div>' +
        '<div class="azh-speak-res-line">شغّل «قراءة السؤال — تشغيل» من فوق وجرّب تاني.</div>';
    } else if (info.why === "silent") {
      h = '<div class="azh-speak-res-bad">✕ المستوى صفر</div>' +
        '<div class="azh-speak-res-line">علّي «قراءة السؤال — مستوى» أو «المستوى العام» من فوق.</div>';
    } else if (info.why === "error") {
      h = '<div class="azh-speak-res-bad">✕ محرك الصوت رفض ينطق</div>' +
        '<div class="azh-speak-res-line">الصوت: <strong>' + esc(info.voice || "—") + '</strong> · التفاصيل: ' + esc(info.error || "—") + '</div>' +
        '<div class="azh-speak-res-line">ده بيحصل على أجهزة مفيهاش كارت صوت. جرّب على جهاز تاني أو شغّل السماعات.</div>';
    } else {
      h = '<div class="azh-speak-res-bad">✕ مفيش نطق</div>' +
        '<div class="azh-speak-res-line">جرّب تاني، ولو المشكلة فضلت قول للي عملك التطبيق.</div>';
    }
    box.innerHTML = h;
  }

  function runTest(box) {
    if (!box) return;
    paintResult(box, { pending: true, voice: (pickVoice() || {}).name || "—", rate: rate() });
    var t0 = Date.now();
    var r = say(TEST_TEXT, {
      kind: "q",
      onend: function () {
        paintResult(box, {
          ok: true, voice: (pickVoice() || {}).name || r.voice, lang: (pickVoice() || {}).lang || r.lang,
          rate: r.rate, volume: r.volume, ms: Date.now() - t0, chars: TEST_TEXT.length
        });
      }
    });
    if (r.ok) return;
    if (r.why === "unsupported") { paintResult(box, { why: "error", error: "unsupported" }); return; }
    paintResult(box, { why: r.why, voice: (pickVoice() || {}).name || "—" });
  }

  function settingsCardHTML() { return '<div class="azh-speak-card">' + statusHTML() + '</div>'; }

  function bindSettingsCard(root, onPick) {
    if (!root) return;
    root.addEventListener("click", function (e) {
      var b = e.target && e.target.closest ? e.target.closest("[data-speak-test]") : null;
      if (!b) return;
      e.preventDefault();
      runTest(root.querySelector("[data-speak-result]"));
    });
    root.addEventListener("change", function (e) {
      var s = e.target && e.target.closest ? e.target.closest("[data-voice-pick]") : null;
      if (!s) return;
      if (typeof onPick === "function") onPick(s.value);
    });
  }

  function esc(t) {
    return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c];
    });
  }

  /* ---------- تشخيص (للتقرير وفحص البناء) ---------- */
  function diagnose() {
    var all = voices();
    return {
      supported: !!synth,
      status: status(),
      voiceCount: all.length,
      arabicCount: arabicVoices().length,
      voices: all.map(function (v) { return { name: v.name, lang: v.lang, uri: v.voiceURI, local: v.localService }; }),
      picked: (pickVoice() || {}).name || null,
      pickedLang: (pickVoice() || {}).lang || null,
      muted: isMuted(),
      volume: volumeFor("q"),
      answerVolume: volumeFor("a"),
      rate: rate(),
      kinds: (window.AZHAR_AUDIO ? { q: kindOn("q"), a: kindOn("a"), sfx: kindOn("sfx"), greeting: kindOn("greeting"), clips: kindOn("clips") } : null),
      speaking: speaking,
      lastSaid: lastSaid,
      lastChunks: lastChunks,
      lastError: lastError
    };
  }

  /* ---------- ستايل ---------- */
  function injectStyle() {
    if (document.getElementById("azh-speak-style")) return;
    var css =
      ".azh-speak-row{margin:10px 0 4px;display:flex;gap:8px;flex-wrap:wrap}" +
      ".azh-speak{display:inline-flex;align-items:center;gap:7px;padding:8px 14px;border-radius:10px;" +
        "border:1px solid rgba(0,0,0,.14);background:#fff;font-family:inherit;font-size:14px;cursor:pointer;color:inherit}" +
      ".azh-speak:hover{border-color:rgba(0,0,0,.3)}" +
      ".azh-speak.is-on{background:#eef7f2;border-color:#3f8f6b;color:#1f5d45}" +
      ".azh-speak-ic{font-size:15px;line-height:1}" +
      ".azh-speak-note{margin:0 0 14px;padding:10px 14px;border-radius:10px;background:#fff6e0;" +
        "border:1px solid #e5c377;font-size:13.5px;line-height:1.7}" +
      ".azh-speak-card .azh-speak-line{font-size:13.5px;line-height:1.8}" +
      ".azh-speak-ok{color:#1f6b4a;font-weight:700}" +
      ".azh-speak-bad{color:#a4341c;font-weight:700}" +
      ".azh-speak-warn{color:#8a6a12;font-weight:700}" +
      ".azh-speak-pick{margin-top:12px;display:flex;gap:10px;align-items:center;flex-wrap:wrap;font-size:13.5px}" +
      ".azh-speak-test{margin-top:12px;display:flex;gap:10px;align-items:center;flex-wrap:wrap}" +
      ".azh-speak-result{margin-top:12px;padding:10px 14px;border-radius:10px;background:#f6f8f5;border:1px solid rgba(0,0,0,.08);font-size:13.5px;line-height:1.9}" +
      ".azh-speak-res-ok{color:#1f6b4a;font-weight:700}" +
      ".azh-speak-res-bad{color:#a4341c;font-weight:700}" +
      ".azh-speak-res-tip{margin-top:6px;color:#8a6a12}" +
      "[data-theme='night'] .azh-speak-result{background:#1b2230;border-color:#2f3b4d}" +
      "[data-theme='contrast'] .azh-speak-result{background:#fff;border:2px solid #000}" +
      "[data-theme='night'] .azh-speak{background:#1d2430;border-color:#2f3b4d;color:#e8eefb}" +
      "[data-theme='night'] .azh-speak.is-on{background:#1f3b30;border-color:#3f8f6b;color:#cfe9dd}" +
      "[data-theme='night'] .azh-speak-note{background:#2a2415;border-color:#6b5a2a;color:#f0e6cc}" +
      "[data-theme='contrast'] .azh-speak{background:#fff;border:2px solid #000;color:#000}" +
      "[data-theme='contrast'] .azh-speak-note{background:#fff;border:2px solid #000;color:#000}";
    var el = document.createElement("style");
    el.id = "azh-speak-style";
    el.textContent = css;
    (document.head || document.documentElement).appendChild(el);
  }

  injectStyle();

  window.AZHAR_SPEECH = {
    say: say,
    stop: stop,
    btn: btn,
    status: status,
    voices: function () { return voices().map(function (v) { return { name: v.name, lang: v.lang, uri: v.voiceURI }; }); },
    diagnose: diagnose,
    chunkText: chunkText,
    settingsCardHTML: settingsCardHTML,
    runTest: runTest,
    bindSettingsCard: bindSettingsCard,
    isSpeaking: function () { return speaking; }
  };
})();
