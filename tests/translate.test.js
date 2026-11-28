/* Tests for translate.js: block grouping, fitting, character clean-up, and rewriting a real PDF in place. */
const fs = require('fs'), path = require('path'), assert = require('assert');
const T = require('../translate.js'), PDFLib = require('pdf-lib');
const FX = path.join(__dirname, 'fixtures');
let pass = 0, fail = 0;
async function t(name, fn) { try { await fn(); pass++; } catch (e) { fail++; console.log('FAIL ' + name + ': ' + e.message); } }
const it = (str, x, y, w, h) => ({ str, x, y, w, h });

(async () => {
  await t('items on one baseline join into one line; a big gap makes a second column block', () => {
    const b = T.buildBlocks([it('Hello', 72, 100, 30, 10), it('world', 106, 100, 30, 10), it('Right column', 320, 100, 60, 10)], { w: 595, h: 842 });
    assert.strictEqual(b.length, 2); assert.strictEqual(b[0].text, 'Hello world'); assert.strictEqual(b[1].text, 'Right column');
  });
  await t('consecutive lines of a paragraph become one block; a gap starts a new one', () => {
    const b = T.buildBlocks([it('First line of text', 72, 100, 90, 10), it('second line of text', 72, 113, 95, 10), it('A new paragraph', 72, 160, 80, 10)], { w: 595, h: 842 });
    assert.strictEqual(b.length, 2); assert.strictEqual(b[0].text, 'First line of text second line of text'); assert.strictEqual(b[0].lineCount, 2);
  });
  await t('hyphenated line ends are joined', () => {
    const b = T.buildBlocks([it('the concen-', 72, 100, 60, 10), it('tration of lead', 72, 113, 70, 10)], null);
    assert.strictEqual(b[0].text, 'the concentration of lead');
  });
  await t('Chinese lines join without spaces', () => {
    const b = T.buildBlocks([it('土壤是常见的', 72, 100, 60, 10), it('痕量证据', 72, 113, 40, 10)], null);
    assert.strictEqual(b[0].text, '土壤是常见的痕量证据');
  });
  await t('a block gets room down to the next block below it, and to the page bottom if none', () => {
    const b = T.buildBlocks([it('Top block text', 72, 100, 80, 10), it('Lower block text', 72, 200, 80, 10)], { w: 595, h: 842 });
    assert(b[0].room > 80 && b[0].room < 100); assert(b[1].room > 500);
  });
  await t('a heading is kept apart from the paragraph under it', () => {
    const b = T.buildBlocks([it('1 Introduction', 72, 100, 80, 13), it('Soil is common trace evidence.', 72, 118, 140, 10.5)], { w: 595, h: 842 });
    assert.strictEqual(b.length, 2);
  });
  await t('a one-line caption may extend to the right margin; a paragraph stays in its column', () => {
    const one = T.buildBlocks([it('Table 1', 72, 100, 40, 10)], { w: 595, h: 842 })[0]; assert(one.roomW > 400);
    const two = T.buildBlocks([it('line one here', 72, 100, 60, 10), it('line two here', 72, 112, 60, 10)], { w: 595, h: 842 })[0]; assert.strictEqual(two.roomW, two.w);
    const hemmed = T.buildBlocks([it('Caption', 72, 100, 40, 10), it('Next column', 200, 100, 50, 10)], { w: 595, h: 842 })[0]; assert(hemmed.roomW < 140);
  });
  await t('needsTranslation: Chinese yes; DOI, URL, numbers and short codes no', () => {
    assert(T.needsTranslation('土壤样品', 'zh')); assert(!T.needsTranslation('doi:10.1234/jtf.2026.0042', 'zh')); assert(!T.needsTranslation('Site A 41 mg/kg', 'zh'));
    assert(T.needsTranslation('El suelo es una prueba común', 'es')); assert(!T.needsTranslation('https://doi.org/10.1/x', 'es')); assert(!T.needsTranslation('12.5', 'es')); assert(!T.needsTranslation('Fig', 'auto'));
  });
  await t('winAnsi keeps accents, swaps look-alikes, and counts what it cannot draw', () => {
    const can = ch => /[ -~ -ÿ–—‘’“”]/.test(ch);
    const r = T.winAnsi('café − 5 ≤ 6 α 中', can);
    assert.strictEqual(r.text, 'café - 5 <= 6 ? ?'); assert.strictEqual(r.lost, 2);
  });
  await t('fitText shrinks long text into a small box, and flags overflow when it cannot', () => {
    const m = (s, z) => s.length * z * 0.5, text = 'word '.repeat(60).trim();
    const f = T.fitText(m, text, 200, 60, 12, 6); assert(f.size < 12 && f.lines.length * f.lineHeight <= 60.5 && !f.overflow);
    assert(T.fitText(m, text, 200, 10, 12, 6).overflow);
    assert.strictEqual(T.fitText(m, 'short', 200, 60, 12, 6).size, 12);
  });

  // ---- a real PDF made by reportlab: pages, properties, bookmarks and the link must survive
  const src = new Uint8Array(fs.readFileSync(path.join(FX, 'zh_article.pdf'))), jpg = new Uint8Array(fs.readFileSync(path.join(FX, 'page_blank.jpg')));
  const plan = [{ index: 0, image: { bytes: jpg, mime: 'image/jpeg' }, crop: { x: 0, y: 0, w: 595.28, h: 841.89 },
    translated: [{ x: 72, y: 60, w: 400, h: 24, room: 60, text: 'A forensic study of heavy metal content in soil samples from northern Ghana', fontSize: 16, bold: true, source: 'x' }],
    keep: [{ str: 'doi:10.1234/jtf.2026.0042', x: 72, y: 100, w: 190, h: 9 }] }];
  const res = await T.rewritePages({ PDFLib, bytes: src, pages: plan, provenance: 'Machine translation (zh to en) test', note: 'Machine translation note' });
  const before = await PDFLib.PDFDocument.load(src), after = await PDFLib.PDFDocument.load(res.bytes);
  await t('page count and size are unchanged', () => { assert.strictEqual(after.getPageCount(), before.getPageCount()); assert.deepStrictEqual(after.getPage(0).getSize(), before.getPage(0).getSize()); });
  await t('document properties are kept, and the provenance is added', () => {
    assert.strictEqual(after.getTitle(), before.getTitle()); assert.strictEqual(after.getAuthor(), before.getAuthor()); assert.strictEqual(after.getSubject(), before.getSubject());
    const info = after.getInfoDict(); assert(/Machine translation \(zh to en\)/.test(info.get(PDFLib.PDFName.of('QTranslation')).decodeText()));
  });
  await t('bookmarks (outline) are kept', () => {
    assert(after.catalog.get(PDFLib.PDFName.of('Outlines')), 'no /Outlines'); assert(before.catalog.get(PDFLib.PDFName.of('Outlines')));
  });
  await t('the link annotation on page 1 is kept', () => {
    const a = after.getPage(0).node.Annots(); assert(a && a.size() === before.getPage(0).node.Annots().size());
  });
  await t('page 2 was not rewritten: its content stream is byte-identical in size', () => {
    const c0 = before.getPage(1).node.Contents(), c1 = after.getPage(1).node.Contents(); assert(c0 && c1);
    const sz = c => c.contents ? c.contents.length : c.asArray().map(r => 0).length;
    assert.strictEqual(sz(after.context.lookup(c1)), sz(before.context.lookup(c0)));
  });
  await t('the old page content is really gone from the file (no unreachable objects left)', () => {
    assert(res.removed > 0); const again = T.prune(after, PDFLib); assert.strictEqual(again.removed, 0);
    assert(res.bytes.length < src.length + jpg.length + 20000);
  });
  await t('the new PDF reloads and reports one tight-fit count', () => { assert.strictEqual(typeof res.tight, 'number'); assert.strictEqual(res.pagesRewritten, 1); });

  console.log('translate.test.js: ' + pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
})();
