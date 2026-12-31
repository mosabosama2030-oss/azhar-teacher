/* =====================================================================
   scene-kit.js — رسوم متحركة للوحدة الأولى، كلها على نفس قواعد العالم
   (نفس اتجاه الإضاءة، نفس السطح، نفس الظل، نفس لمعة الزجاج)
   استخدام:
     AzharScene.mount(el, 'flame' | 'drop' | 'smoke' | 'rust' | 'alveoli', {label:'...'})
   أو تلقائيًا: <div data-sk-scene="flame" data-sk-label="..."></div>
   ملف مستقل: مفيش أي مكتبة خارجية.
   ===================================================================== */
(function () {
  'use strict';
  var NS = (window.AzharScene = window.AzharScene || {});

  var C = { gold:'#c8a53c', goldSoft:'#efdca6', em:'#0c3a2d', em2:'#15523f', em3:'#1d6b52', cream:'#f7f4ec' };

  /* defs مشتركة: نفس التدرّجات في كل المشاهد => نفس "خامة" الضوء */
  function defs(id) {
    return '' +
    '<defs>' +
      '<radialGradient id="' + id + '-key" cx="78%" cy="14%" r="72%">' +
        '<stop offset="0" stop-color="#ffe9b0" stop-opacity=".85"/><stop offset=".55" stop-color="#c8a53c" stop-opacity=".16"/><stop offset="1" stop-color="#c8a53c" stop-opacity="0"/>' +
      '</radialGradient>' +
      '<linearGradient id="' + id + '-glass" x1="0" y1="0" x2="1" y2="1">' +
        '<stop offset="0" stop-color="#ffffff" stop-opacity=".38"/><stop offset=".45" stop-color="#ffffff" stop-opacity=".06"/><stop offset="1" stop-color="#ffffff" stop-opacity=".16"/>' +
      '</linearGradient>' +
      '<linearGradient id="' + id + '-metal" x1="0" y1="0" x2="1" y2="0">' +
        '<stop offset="0" stop-color="#1b2b26"/><stop offset=".35" stop-color="#4a5c55"/><stop offset=".52" stop-color="#8d9a92"/><stop offset=".68" stop-color="#39473f"/><stop offset="1" stop-color="#16211d"/>' +
      '</linearGradient>' +
      '<linearGradient id="' + id + '-flame" x1="0" y1="1" x2="0" y2="0">' +
        '<stop offset="0" stop-color="#1d6b52"/><stop offset=".28" stop-color="#7fd0b0"/><stop offset=".58" stop-color="#efdca6"/><stop offset=".82" stop-color="#ffd27a"/><stop offset="1" stop-color="#fff6dd"/>' +
      '</linearGradient>' +
      '<radialGradient id="' + id + '-glow" cx="50%" cy="50%" r="50%">' +
        '<stop offset="0" stop-color="#ffd98a" stop-opacity=".55"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/>' +
      '</radialGradient>' +
      '<filter id="' + id + '-soft" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="6"/></filter>' +
      '<filter id="' + id + '-softer" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="16"/></filter>' +
    '</defs>';
  }

  var SCENES = {
    /* لهب: موقد معمل — اللهب بيترفرف، والهالة بتتغيّر معاه */
    flame: function (id) {
      return '<g class="sk-anim">' +
        '<ellipse cx="160" cy="196" rx="86" ry="52" fill="url(#' + id + '-glow)" filter="url(#' + id + '-softer)"/>' +
        '<rect x="132" y="196" width="56" height="74" rx="8" fill="url(#' + id + '-metal)"/>' +
        '<rect x="120" y="262" width="80" height="12" rx="6" fill="#0d1a16"/>' +
        '<rect x="146" y="176" width="28" height="26" rx="4" fill="url(#' + id + '-metal)"/>' +
        '<g style="transform-origin:160px 176px;animation:sk-flicker 1.6s ease-in-out infinite">' +
          '<path d="M160 60 C186 104 196 132 196 150 C196 172 180 182 160 182 C140 182 124 172 124 150 C124 132 134 104 160 60 Z" fill="url(#' + id + '-flame)" opacity=".95"/>' +
          '<path d="M160 108 C172 132 176 146 176 154 C176 166 169 172 160 172 C151 172 144 166 144 154 C144 146 148 132 160 108 Z" fill="#fff6dd" opacity=".85"/>' +
        '</g>' +
        '<ellipse cx="160" cy="176" rx="26" ry="6" fill="#0a1512" opacity=".5"/>' +
      '</g>';
    },
    /* سحاحة: نقطة بتنزل من طرف السحاحة على سطح المحلول */
    drop: function (id) {
      return '<g class="sk-anim">' +
        '<rect x="146" y="24" width="28" height="132" rx="6" fill="url(#' + id + '-glass)" stroke="#efdca6" stroke-opacity=".45"/>' +
        '<rect x="152" y="40" width="16" height="96" rx="4" fill="#8fd8c0" opacity=".55"/>' +
        '<path d="M146 152 L174 152 L166 168 L154 168 Z" fill="#dfe9e4" opacity=".8"/>' +
        '<circle cx="160" cy="176" r="5.5" fill="#8fd8c0">' +
          '<animate attributeName="cy" values="172;252" dur="2.4s" repeatCount="indefinite"/>' +
          '<animate attributeName="opacity" values="0;1;1;0" dur="2.4s" repeatCount="indefinite"/>' +
        '</circle>' +
        '<g><ellipse cx="160" cy="252" rx="10" ry="3" fill="#bfeee0" opacity=".9">' +
          '<animate attributeName="rx" values="6;26" dur="2.4s" repeatCount="indefinite"/>' +
          '<animate attributeName="opacity" values=".9;0" dur="2.4s" repeatCount="indefinite"/>' +
        '</ellipse></g>' +
        '<path d="M96 246 L224 246 L216 292 L104 292 Z" fill="url(#' + id + '-glass)" stroke="#efdca6" stroke-opacity=".4"/>' +
        '<path d="M104 262 L216 262 L216 292 L104 292 Z" fill="#2f9c7e" opacity=".55"/>' +
        '<path d="M108 258 L150 258" stroke="#ffffff" stroke-opacity=".55" stroke-width="3" stroke-linecap="round"/>' +
      '</g>';
    },
    /* مدخنة: عمود دخان بيتصاعد (تلوث الهواء) */
    smoke: function (id) {
      var puffs = '', i;
      for (i = 0; i < 6; i++) {
        puffs += '<circle cx="152" cy="140" r="' + (10 + i * 3) + '" fill="#dfeae5" opacity=".5" filter="url(#' + id + '-soft)">' +
          '<animate attributeName="cy" values="142;18" dur="' + (5 + i * .6) + 's" begin="' + (i * .7) + 's" repeatCount="indefinite"/>' +
          '<animate attributeName="cx" values="152;' + (92 - i * 7) + '" dur="' + (5 + i * .6) + 's" begin="' + (i * .7) + 's" repeatCount="indefinite"/>' +
          '<animate attributeName="r" values="8;' + (30 + i * 7) + '" dur="' + (5 + i * .6) + 's" begin="' + (i * .7) + 's" repeatCount="indefinite"/>' +
          '<animate attributeName="opacity" values="0;.55;0" dur="' + (5 + i * .6) + 's" begin="' + (i * .7) + 's" repeatCount="indefinite"/>' +
        '</circle>';
      }
      return '<g class="sk-anim">' +
        '<path d="M132 288 L140 148 L172 148 L180 288 Z" fill="url(#' + id + '-metal)"/>' +
        '<rect x="134" y="142" width="44" height="8" rx="3" fill="#33443c"/>' +
        '<rect x="140" y="152" width="32" height="10" fill="#0a1512" opacity=".75"/>' +
        puffs +
        '<rect x="96" y="286" width="132" height="8" rx="4" fill="#0b1712"/>' +
      '</g>';
    },
    /* صدأ: بقعة صدأ بتنتشر على حديد */
    rust: function (id) {
      return '<g class="sk-anim">' +
        '<rect x="58" y="188" width="204" height="44" rx="6" fill="url(#' + id + '-metal)"/>' +
        '<path d="M58 200 q14 -10 26 0 q10 8 -4 14 q-14 6 -22 -2 q-6 -6 0 -12 Z" fill="#a4552a" opacity=".9"/>' +
        '<path d="M96 214 q22 -14 44 -2 q20 12 -2 20 q-30 8 -44 -4 q-8 -8 2 -14 Z" fill="#8c3f1e" opacity=".85">' +
          '<animate attributeName="opacity" values=".25;.9;.7" dur="6s" repeatCount="indefinite"/></path>' +
        '<path d="M168 192 q26 -8 42 4 q14 12 -6 18 q-26 6 -40 -6 q-10 -8 4 -16 Z" fill="#b96a34" opacity=".8">' +
          '<animate attributeName="opacity" values=".15;.85;.6" dur="7s" repeatCount="indefinite"/></path>' +
        '<path d="M222 206 q18 -6 30 6 q10 12 -8 18 q-22 4 -30 -8 q-6 -10 8 -16 Z" fill="#7d3417" opacity=".75">' +
          '<animate attributeName="opacity" values=".1;.8;.5" dur="8s" repeatCount="indefinite"/></path>' +
        '<path d="M58 188 L262 188" stroke="#ffffff" stroke-opacity=".22" stroke-width="2"/>' +
        '<path d="M58 232 L262 232" stroke="#000000" stroke-opacity=".35" stroke-width="3"/>' +
      '</g>';
    },
    /* حويصلات هوائية: بتتفتح وتتقفل (تنفس) */
    alveoli: function (id) {
      var sacs = [[116,182,34],[170,158,30],[212,196,26],[152,214,24]], g = '';
      for (var i = 0; i < sacs.length; i++) {
        var s = sacs[i];
        g += '<g style="transform-origin:' + s[0] + 'px ' + s[1] + 'px;animation:sk-breathe ' + (3.2 + i * .25) + 's ease-in-out infinite">' +
          '<circle cx="' + s[0] + '" cy="' + s[1] + '" r="' + s[2] + '" fill="#e3b7b0" opacity=".28"/>' +
          '<circle cx="' + s[0] + '" cy="' + s[1] + '" r="' + s[2] + '" fill="none" stroke="#f0cdc6" stroke-width="2.4" opacity=".85"/>' +
          '<circle cx="' + (s[0] - s[2] * .3) + '" cy="' + (s[1] - s[2] * .35) + '" r="' + (s[2] * .3) + '" fill="#ffffff" opacity=".28"/>' +
        '</g>';
      }
      return '<g class="sk-anim">' +
        '<path d="M60 250 q40 -40 90 -18 q60 26 100 -6" stroke="#c98f86" stroke-width="9" fill="none" stroke-linecap="round" opacity=".8"/>' +
        g + '</g>';
    }
  };

  var LABELS = {
    flame: 'احتراق: وقود + أكسجين + حرارة',
    drop: 'السحاحة: قياس حجم المحلول نقطة نقطة',
    smoke: 'الدخان: نواتج الاحتراق بتطلع للهوا',
    rust: 'الصدأ: حديد + أكسجين + رطوبة',
    alveoli: 'الحويصلات الهوائية: تبادل الغازات'
  };

  NS.scene = function (kind, opt) {
    opt = opt || {};
    var id = 'sk' + Math.random().toString(36).slice(2, 8);
    var body = (SCENES[kind] || SCENES.flame)(id);
    var label = opt.label || LABELS[kind] || '';
    return '<div class="sk-scene" style="aspect-ratio:4/3">' +
      '<div class="sk-bench"></div>' +
      '<svg viewBox="0 0 320 300" style="position:absolute;inset:0;width:100%;height:100%;z-index:2" role="img" aria-label="' + label + '">' +
        defs(id) + '<rect width="320" height="300" fill="url(#' + id + '-key)"/>' +
        '<g opacity=".18" filter="url(#' + id + '-soft)" transform="translate(0,408) scale(1,-1)" style="pointer-events:none">' + body + '</g>' +
        body +
      '</svg>' +
      '<div class="sk-contact" style="top:calc(var(--sk-surface) - 6px)"></div>' +
      (label ? '<div class="sk-caption">' + label + '</div>' : '') +
      '</div>';
  };

  /* صورة حقيقية جوه نفس العالم */
  NS.photo = function (src, caption, credit, opt) {
    opt = opt || {};
    return '<figure class="sk-scene" style="margin:0;aspect-ratio:' + (opt.ratio || '4/3') + '">' +
      '<div class="sk-bench"></div>' +
      '<div class="sk-photo" style="position:absolute;inset:10px 10px 14px;z-index:2">' +
        '<img src="' + src + '" alt="">' +
        (caption ? '<figcaption class="sk-caption">' + caption + (credit ? '<span class="sk-credit">' + credit + '</span>' : '') + '</figcaption>' : '') +
      '</div>' +
      '<div class="sk-contact" style="top:calc(var(--sk-surface) - 6px);opacity:.7"></div>' +
    '</figure>';
  };

  NS.mount = function (el, kind, opt) { el.innerHTML = NS.scene(kind, opt); return el; };

  function auto() {
    var nodes = document.querySelectorAll('[data-sk-scene]');
    for (var i = 0; i < nodes.length; i++) {
      NS.mount(nodes[i], nodes[i].getAttribute('data-sk-scene'), { label: nodes[i].getAttribute('data-sk-label') || '' });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto); else auto();
})();
