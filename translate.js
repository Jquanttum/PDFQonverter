/* PDF Qonverter - translate.js
 * The DOM-free parts of "Translate a PDF" (the translation itself is done by the browser, see convert-ui.js):
 *   buildBlocks   groups the text items of a page into paragraph-sized blocks with a bounding box
 *   needsTranslation / fitText / winAnsi    decide what to translate and lay the new text into the old box
 *   rewritePages  puts the translated text into the ORIGINAL file (same pages, Info, XMP, bookmarks, links, labels)
 *   prune         deletes every object that is no longer reachable, so the old text really is gone from the file
 * Coordinates for blocks are in points with the origin at the top-left of the visible page area.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.QTranslate = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var CJK = /[⺀-⿟　-〿぀-ヿ㄀-ㄯ㆐-ㇿ㐀-䶿一-鿿가-힯豈-﫿＀-￯]/;
  var CJK_G = new RegExp(CJK.source, 'g');
  function isCjk(s) { return CJK.test(s); }
  function median(a) { if (!a.length) return 0; var b = a.slice().sort(function (x, y) { return x - y; }); return b[Math.floor(b.length / 2)]; }

  /* ---------------------------------------------------------------- items -> lines -> blocks */
  /** items: [{str, x, y (baseline, from top), w, h}] */
  function buildBlocks(items, size) {
    var it = items.filter(function (i) { return i.str && i.str.trim() && i.h > 0.5; }).sort(function (a, b) { return a.y - b.y || a.x - b.x; });
    var rows = [];
    it.forEach(function (i) {
      var row = rows.filter(function (r) { return Math.abs(r.y - i.y) <= 0.5 * Math.max(r.h, i.h); })[0];
      if (row) { row.items.push(i); row.y = (row.y * (row.items.length - 1) + i.y) / row.items.length; row.h = Math.max(row.h, i.h); }
      else rows.push({ y: i.y, h: i.h, items: [i] });
    });
    // a row becomes one segment per column: a big horizontal gap starts a new segment
    var segs = [];
    rows.forEach(function (r) {
      r.items.sort(function (a, b) { return a.x - b.x; });
      var cur = null;
      r.items.forEach(function (i) {
        if (cur && i.x - cur.x1 <= 2.5 * r.h) {
          var gap = i.x - cur.x1, joinNoSpace = isCjk(cur.text.slice(-1)) || isCjk(i.str.charAt(0));
          cur.text += (gap > 0.2 * r.h && !joinNoSpace && !/\s$/.test(cur.text) && !/^\s/.test(i.str) ? ' ' : '') + i.str;
          cur.x1 = Math.max(cur.x1, i.x + i.w); cur.items.push(i);
        } else {
          cur = { x0: i.x, x1: i.x + i.w, y: r.y, h: r.h, text: i.str, items: [i] }; segs.push(cur);
        }
      });
    });
    segs.sort(function (a, b) { return a.y - b.y || a.x0 - b.x0; });
    var blocks = [];
    segs.forEach(function (s) {
      var best = null, bd = 1e9;
      blocks.forEach(function (b) {
        var l = b.lines[b.lines.length - 1], dy = s.y - l.y;
        if (dy < 0.5 * s.h || dy > 2.1 * Math.max(s.h, l.h)) return;
        if (Math.abs(s.h - l.h) > 0.12 * Math.max(s.h, l.h)) return;   // a heading is not part of the paragraph under it
        var ov = Math.min(s.x1, b.x1) - Math.max(s.x0, b.x0);
        if (ov < 0.4 * Math.min(s.x1 - s.x0, b.x1 - b.x0)) return;
        if (Math.abs(s.x0 - l.x0) > 2.5 * s.h && Math.abs(s.x0 - b.x0) > 2.5 * s.h) return;
        if (dy < bd) { bd = dy; best = b; }
      });
      if (best) { best.lines.push(s); best.x0 = Math.min(best.x0, s.x0); best.x1 = Math.max(best.x1, s.x1); }
      else blocks.push({ lines: [s], x0: s.x0, x1: s.x1 });
    });
    var out = blocks.map(function (b) {
      var first = b.lines[0], last = b.lines[b.lines.length - 1], text = '';
      b.lines.forEach(function (l, i) {
        var t = l.text.replace(/\s+/g, ' ').trim();
        if (i === 0) text = t;
        else if (/[A-Za-zÀ-ɏ]-$/.test(text) && /^[a-z]/.test(t)) text = text.slice(0, -1) + t;
        else text += (isCjk(text.slice(-1)) || isCjk(t.charAt(0)) ? '' : ' ') + t;
      });
      var fs = median(b.lines.map(function (l) { return l.h; }));
      return { text: text, x: b.x0, y: first.y - 0.85 * first.h, w: b.x1 - b.x0, h: (last.y + 0.3 * last.h) - (first.y - 0.85 * first.h), fontSize: fs, lineCount: b.lines.length,
        items: b.lines.reduce(function (a, l) { return a.concat(l.items); }, []) };
    });
    out.sort(function (a, b) { return a.y - b.y || a.x - b.x; });
    // room below each block (to the next block under it in the same column) so longer text can use the white space
    out.forEach(function (b) {
      var limit = size ? size.h - 18 : b.y + b.h + 40;
      out.forEach(function (o) {
        if (o === b || o.y <= b.y + b.h * 0.5) return;
        if (Math.min(o.x + o.w, b.x + b.w) - Math.max(o.x, b.x) > 0.3 * Math.min(o.w, b.w) && o.y < limit) limit = o.y;
      });
      b.room = Math.max(b.h, limit - 1.5 - b.y);
      // a one-line title or caption may use free space to its right (English is usually wider than the original)
      var wl = size ? size.w - 36 : b.x + b.w;
      if (b.lineCount === 1) out.forEach(function (o) {
        if (o !== b && o.x >= b.x + b.w - 1 && o.y < b.y + b.h && o.y + o.h > b.y) wl = Math.min(wl, o.x - 6);
      });
      b.roomW = b.lineCount === 1 ? Math.max(b.w, wl - b.x) : b.w;
    });
    return out;
  }

  /* ---------------------------------------------------------------- what to translate */
  var KEEP = /^(?:https?:\/\/|www\.|doi:|10\.\d{4,}\/|[\w.+-]+@[\w-]+\.)/i;
  /** source: 'auto' or a language code. Blocks that are numbers, DOIs, URLs or too short to be sentences are left alone. */
  function needsTranslation(text, source) {
    var t = text.trim(); if (!t || KEEP.test(t)) return false;
    var cjk = (t.match(CJK_G) || []).length;
    if (/^(zh|ja|ko)/.test(source || '')) return cjk > 0;
    if (cjk > 0) return true;
    var letters = (t.match(/[A-Za-zÀ-ɏͰ-ϿЀ-ӿ؀-ۿ]/g) || []).length;
    return letters >= 4 && /\s/.test(t);
  }

  /* ---------------------------------------------------------------- text that Helvetica can draw */
  var MAP = { '−': '-', '‐': '-', '‑': '-', '‒': '-', '―': '—', ' ': ' ', ' ': ' ', ' ': ' ', ' ': ' ', ' ': ' ', ' ': ' ',
    '≤': '<=', '≥': '>=', '≠': '!=', 'µ': 'µ', 'μ': 'µ', '→': '->', '←': '<-', '≈': '~', '×': '×',
    '、': ',', '。': '.', '，': ',', '；': ';', '：': ':', '（': '(', '）': ')', '“': '“', '”': '”' };
  /** Replaces characters the standard PDF fonts cannot draw. canEncode(ch) comes from the font. Returns {text, lost}. */
  function winAnsi(text, canEncode) {
    var out = '', lost = 0;
    Array.from(text.replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, '')).forEach(function (ch) {
      if (ch === '\n' || ch === ' ' || canEncode(ch)) { out += ch; return; }
      if (MAP[ch] != null && (MAP[ch].length > 1 || canEncode(MAP[ch]))) { out += MAP[ch]; return; }
      var base = ch.normalize('NFKD').replace(/[̀-ͯ]/g, '');
      if (base && base !== ch && Array.from(base).every(function (c) { return canEncode(c); })) { out += base; return; }
      out += '?'; lost++;
    });
    return { text: out, lost: lost };
  }

  /* ---------------------------------------------------------------- laying the new text into the old box */
  function wrap(measure, text, size, maxW) {
    var words = text.split(/\s+/).filter(Boolean), lines = [], cur = '';
    words.forEach(function (w) {
      var trial = cur ? cur + ' ' + w : w;
      if (measure(trial, size) <= maxW || !cur) cur = trial; else { lines.push(cur); cur = w; }
    });
    if (cur) lines.push(cur);
    return lines;
  }
  /** Largest size (<= start, >= min) at which the text fits in w x room. {size, lines, lineHeight, overflow} */
  function fitText(measure, text, w, room, start, min) {
    var size = start, res;
    for (; size >= min - 0.001; size -= 0.25) {
      var lines = wrap(measure, text, size, w), lh = size * 1.16;
      res = { size: size, lines: lines, lineHeight: lh, overflow: false };
      if (lines.length * lh <= room + 0.5 && lines.every(function (l) { return measure(l, size) <= w + 0.5; })) return res;
    }
    var s = Math.max(min, Math.min(start, size + 0.25)), l2 = wrap(measure, text, s, w);
    return { size: s, lines: l2, lineHeight: s * 1.16, overflow: true };
  }

  /* ---------------------------------------------------------------- the file itself */
  function prune(doc, PDFLib) {
    var ctx = doc.context, seen = new Set(), stack = [];
    function key(r) { return r.objectNumber + ' ' + r.generationNumber; }
    function visit(o) {
      if (o instanceof PDFLib.PDFRef) { var k = key(o); if (seen.has(k)) return; seen.add(k); visit(ctx.lookup(o)); return; }
      if (o instanceof PDFLib.PDFStream) { visit(o.dict); return; }
      if (o instanceof PDFLib.PDFDict) { o.entries().forEach(function (e) { stack.push(e[1]); }); return; }
      if (o instanceof PDFLib.PDFArray) { for (var i = 0; i < o.size(); i++) stack.push(o.get(i)); }
    }
    if (ctx.trailerInfo.Root) stack.push(ctx.trailerInfo.Root);
    if (ctx.trailerInfo.Info) stack.push(ctx.trailerInfo.Info);
    while (stack.length) visit(stack.pop());
    var dead = [];
    ctx.enumerateIndirectObjects().forEach(function (e) { if (!seen.has(key(e[0]))) dead.push(e[0]); });
    dead.forEach(function (r) { ctx.delete(r); });
    return { kept: seen.size, removed: dead.length };
  }

  /**
   * Rewrites the pages that were translated; everything else in the file stays as it was.
   * opts: { PDFLib, bytes, pages: [{ index, image:{bytes}, crop:{x,y,w,h}, translated:[{x,y,w,h,text,fontSize,bold}], keep:[{str,x,y,w,h}] }],
   *         provenance: string, note: { text } | null }
   * Returns { bytes, lost, tight, pagesRewritten, removed }
   */
  async function rewritePages(opts) {
    var L = opts.PDFLib, doc = await L.PDFDocument.load(opts.bytes, { ignoreEncryption: false, updateMetadata: false }), pages = doc.getPages();
    var reg = await doc.embedFont(L.StandardFonts.Helvetica), bold = await doc.embedFont(L.StandardFonts.HelveticaBold);
    var lost = 0, tight = 0;
    function enc(font) { return function (ch) { try { font.encodeText(ch); return true; } catch (e) { return false; } }; }
    function measure(font) { return function (t, s) { return font.widthOfTextAtSize(t, s); }; }
    for (var p = 0; p < opts.pages.length; p++) {
      var pg = opts.pages[p], page = pages[pg.index], c = pg.crop;
      // drop the old contents and resources; the image replaces the picture, real text goes back on top
      page.node.delete(L.PDFName.of('Contents'));
      page.node.set(L.PDFName.of('Resources'), doc.context.obj({}));
      var img = pg.image.mime === 'image/png' ? await doc.embedPng(pg.image.bytes) : await doc.embedJpg(pg.image.bytes);
      page.drawImage(img, { x: c.x, y: c.y, width: c.w, height: c.h });
      pg.keep.forEach(function (k) {
        var s = winAnsi(k.str, enc(reg)); if (!s.text.trim()) return;
        var size = Math.max(2, k.h), wd = reg.widthOfTextAtSize(s.text, size); if (wd > k.w && k.w > 1) size = Math.max(2, size * k.w / wd);
        page.drawText(s.text, { x: c.x + k.x, y: c.y + c.h - k.y, size: size, font: reg, opacity: 0 });
      });
      pg.translated.forEach(function (b) {
        var font = b.bold ? bold : reg, clean = winAnsi(b.text, enc(font)); lost += clean.lost;
        var fit = fitText(measure(font), clean.text, b.roomW || b.w, b.room, Math.max(5, b.fontSize), Math.max(4.5, b.fontSize * 0.55));
        if (fit.overflow) tight++;
        var top = c.y + c.h - b.y;
        fit.lines.forEach(function (ln, i) {
          page.drawText(ln, { x: c.x + b.x, y: top - fit.size * 0.92 - i * fit.lineHeight, size: fit.size, font: font, color: L.rgb(0, 0, 0) });
        });
      });
      if (p === 0 && opts.note) {
        var nt = winAnsi(opts.note, enc(reg)).text, sz = 6.5;
        page.drawText(nt, { x: c.x + 14, y: c.y + 6, size: sz, font: reg, color: L.rgb(0.35, 0.35, 0.35), maxWidth: c.w - 28 });
      }
    }
    // the structure tree points into the old content streams, so it is dropped; everything else is kept
    var root = doc.catalog; root.delete(L.PDFName.of('StructTreeRoot')); root.delete(L.PDFName.of('MarkInfo'));
    if (opts.provenance) doc.getInfoDict().set(L.PDFName.of('QTranslation'), L.PDFString.of(opts.provenance));
    var pr = prune(doc, L);
    var bytes = await doc.save({ useObjectStreams: false, updateFieldAppearances: false });
    return { bytes: bytes, lost: lost, tight: tight, pagesRewritten: opts.pages.length, removed: pr.removed };
  }

  return { buildBlocks: buildBlocks, needsTranslation: needsTranslation, winAnsi: winAnsi, fitText: fitText, wrap: wrap, prune: prune, rewritePages: rewritePages, isCjk: isCjk };
});
