/* export/zip.js — كاتب ZIP صغير ومحدَّد (deterministic): نفس المدخلات = نفس البايتات.
   مضغوط بـ deflate الخام. يُستخدم لبناء ملفات .docx من غير أي مكتبة خارجية. */
"use strict";

var zlib = require("zlib");

var CRC_TABLE = (function () {
  var t = new Array(256);
  for (var n = 0; n < 256; n++) {
    var c = n;
    for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf) {
  var c = 0xFFFFFFFF;
  for (var i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xFF] ^ (c >>> 8);
  return (c ^ 0xFFFFFFFF) >>> 0;
}

function dosTime(d) {
  return {
    time: ((d.getHours() & 31) << 11) | ((d.getMinutes() & 63) << 5) | ((d.getSeconds() / 2) & 31),
    date: (((d.getFullYear() - 1980) & 127) << 9) | (((d.getMonth() + 1) & 15) << 5) | (d.getDate() & 31)
  };
}

/* entries: [{name, data(Buffer|string)}] — يُخزَّن كل مدخل مضغوطًا */
function zip(entries, opts) {
  opts = opts || {};
  var stamp = dosTime(opts.date instanceof Date ? opts.date : new Date(0));
  var locals = [], centrals = [], offset = 0;

  entries.forEach(function (e) {
    var nameBuf = Buffer.from(e.name, "utf8");
    var raw = Buffer.isBuffer(e.data) ? e.data : Buffer.from(e.data, "utf8");
    var comp = e.store ? raw : zlib.deflateRawSync(raw, { level: 9 });
    var crc = crc32(raw);

    var lh = Buffer.alloc(30);
    lh.writeUInt32LE(0x04034b50, 0);
    lh.writeUInt16LE(20, 4);            /* version needed */
    lh.writeUInt16LE(0x0800, 6);        /* UTF-8 flag */
    lh.writeUInt16LE(e.store ? 0 : 8, 8);
    lh.writeUInt16LE(stamp.time, 10);
    lh.writeUInt16LE(stamp.date, 12);
    lh.writeUInt32LE(crc, 14);
    lh.writeUInt32LE(comp.length, 18);
    lh.writeUInt32LE(raw.length, 22);
    lh.writeUInt16LE(nameBuf.length, 26);
    lh.writeUInt16LE(0, 28);
    locals.push(lh, nameBuf, comp);

    var ch = Buffer.alloc(46);
    ch.writeUInt32LE(0x02014b50, 0);
    ch.writeUInt16LE(20, 4);
    ch.writeUInt16LE(20, 6);
    ch.writeUInt16LE(0x0800, 8);
    ch.writeUInt16LE(e.store ? 0 : 8, 10);
    ch.writeUInt16LE(stamp.time, 12);
    ch.writeUInt16LE(stamp.date, 14);
    ch.writeUInt32LE(crc, 16);
    ch.writeUInt32LE(comp.length, 20);
    ch.writeUInt32LE(raw.length, 24);
    ch.writeUInt16LE(nameBuf.length, 28);
    ch.writeUInt16LE(0, 30);
    ch.writeUInt16LE(0, 32);
    ch.writeUInt16LE(0, 34);
    ch.writeUInt16LE(0, 36);
    ch.writeUInt32LE(0, 38);
    ch.writeUInt32LE(offset, 42);
    centrals.push(ch, nameBuf);

    offset += lh.length + nameBuf.length + comp.length;
  });

  var centralBuf = Buffer.concat(centrals);
  var end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(0, 4);
  end.writeUInt16LE(0, 6);
  end.writeUInt16LE(entries.length, 8);
  end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(centralBuf.length, 12);
  end.writeUInt32LE(offset, 16);
  end.writeUInt16LE(0, 20);

  return Buffer.concat([Buffer.concat(locals), centralBuf, end]);
}

/* تشويش الخط لصيغة Office (odttf): XOR أول 32 بايت بمفتاح GUID بايتات little-endian مكرَّرًا */
function obfuscateFont(fontBuf, guid) {
  var hex = guid.replace(/[{}]/g, "").replace(/-/g, "");
  var b = Buffer.from(hex, "hex"); /* 16 بايت بترتيب النص */
  /* إعادة ترتيب: data1/data2/data3 بترتيب little-endian ثم data4 كما هو */
  var key = Buffer.concat([
    Buffer.from([b[3], b[2], b[1], b[0]]),
    Buffer.from([b[5], b[4]]),
    Buffer.from([b[7], b[6]]),
    b.slice(8, 16)
  ]);
  var out = Buffer.from(fontBuf);
  for (var i = 0; i < 32 && i < out.length; i++) out[i] = out[i] ^ key[i % 16];
  return out;
}

function guidFrom(seed) {
  var h = 0x811c9dc5;
  var s = String(seed);
  var parts = [];
  for (var i = 0; i < 4; i++) {
    for (var j = 0; j < s.length; j++) { h = (h ^ s.charCodeAt(j)) >>> 0; h = (h * 0x01000193) >>> 0; }
    parts.push(h.toString(16).padStart(8, "0"));
    h = (h + i + 1) >>> 0;
  }
  var hex = parts.join("");
  return "{" + hex.slice(0, 8) + "-" + hex.slice(8, 12) + "-" + hex.slice(12, 16) + "-" +
    hex.slice(16, 20) + "-" + hex.slice(20, 32) + "}";
}

module.exports = { zip: zip, crc32: crc32, obfuscateFont: obfuscateFont, guidFrom: guidFrom };
