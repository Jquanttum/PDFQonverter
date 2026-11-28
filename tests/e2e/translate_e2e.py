"""Translate a PDF, end to end, with a stand-in for the browser's translator (the real one needs a language-pack download).
The stand-in returns the English prepared in tests/fixtures/zh_expected.json. What is checked is everything around it:
the file keeps its pages, properties, bookmarks, link and DOI text, the Chinese is really gone, and the result opens."""
import json, os, pathlib, re, subprocess, tempfile
from playwright.sync_api import sync_playwright
ROOT = str(pathlib.Path(__file__).resolve().parents[2]) + '/'
FX = ROOT + 'tests/fixtures/'
SP = (os.environ.get('QPDF_E2E_OUT') or tempfile.mkdtemp(prefix='qpdf-e2e-')).rstrip('/') + '/'
LAUNCH = {'headless': True, 'args': ['--no-sandbox']}
if os.environ.get('QPDF_CHROME'): LAUNCH['executable_path'] = os.environ['QPDF_CHROME']
fails = []
def ok(c, m):
    print(('PASS ' if c else 'FAIL ') + m)
    if not c: fails.append(m)

EXP = json.load(open(FX + 'zh_expected.json', encoding='utf-8'))
FAKE = """
(() => {
  const MAP = %s, norm = s => s.replace(/\\s+/g, '');
  const table = {}; Object.keys(MAP).forEach(k => table[norm(k)] = MAP[k]);
  window.__asked = [];
  window.Translator = {
    availability: async o => (o.sourceLanguage === 'zh' && o.targetLanguage === 'en') ? 'available' : 'unavailable',
    create: async o => ({ translate: async t => { window.__asked.push(t); return table[norm(t)] || ('[no stand-in for] ' + t.length); }, destroy() {} })
  };
})();
""" % json.dumps(EXP, ensure_ascii=False)

def sh(*a):
    r = subprocess.run(a, capture_output=True, text=True); return r.stdout

with sync_playwright() as p:
    b = p.chromium.launch(**LAUNCH)
    ctx = b.new_context(viewport={'width': 1360, 'height': 900}, accept_downloads=True)
    page = ctx.new_page(); errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.add_init_script(FAKE)
    page.goto('http://127.0.0.1:8765/index.html')
    page.click('.seg-btn[data-mode=convert]'); page.click('#cvNav .cv-item[data-task=translate]')
    with page.expect_file_chooser() as fc: page.click('#cvBrowse')
    fc.value.set_files([FX + 'zh_article.pdf']); page.wait_for_selector('.cv-file')
    ok(page.input_value('#cvSrcLang') == 'auto' and page.input_value('#cvTgtLang') == 'en', 'defaults: detect the language, translate into English')
    page.click('#cvGo'); page.wait_for_selector('#cvResult .result', timeout=60000)
    res = page.inner_text('#cvResult'); print(res[:900].replace('\n', ' | '))
    ok('Done.' in res and 'translated' in res, 'translation finished')
    ok('none of the original text found' in res, 'the in-app leak check ran and passed')
    asked = page.evaluate('window.__asked'); ok(len(asked) >= 5 and not any(re.search(r'[A-Za-z]{4}', a) and not re.search(r'[一-鿿]', a) for a in asked), 'only Chinese passages were sent to the translator (DOI and page 2 stay out): %d asked' % len(asked))
    with page.expect_download(timeout=30000) as dl: page.click('#cvDl')
    out = SP + 'zh_article_en.pdf'; dl.value.save_as(out)
    ok(dl.value.suggested_filename == 'zh_article (en).pdf', 'download name: ' + dl.value.suggested_filename)

    txt = sh('pdftotext', '-layout', out, '-')
    ok(not re.search(r'[⺀-鿿가-힯]', txt), 'no Chinese characters left in the saved file text layer (pdftotext)')
    ok('forensic study of heavy metal' in txt.replace('\n', ' ') or 'forensic study of' in txt, 'translated title is there as real text')
    ok('doi:10.1234/jtf.2026.0042' in txt, 'the DOI line is still readable text (what Mendeley looks for)')
    ok('Site A 41 mg/kg' in txt and 'Table 1 Lead content' in txt, 'page 2 is intact and its caption translated')
    ok('Machine translation (Chinese to English)' in txt.replace('\n', ' '), 'page 1 carries the machine-translation note')
    info = sh('pdfinfo', out)
    ok('Pages:           2' in info, 'still 2 pages')
    ok('Soil heavy metals, northern Ghana (zh)' in info and 'Ama Mensah; Kofi Boateng' in info, 'Title and Author properties unchanged')
    import pypdf
    r = pypdf.PdfReader(out)
    ok(len(r.outline) == 2, 'bookmarks kept: %d' % len(r.outline))
    ok(any('/Annots' in pg and len(pg['/Annots']) >= 1 for pg in r.pages[:1]), 'the DOI link on page 1 is still clickable')
    ok(str(r.metadata.get('/QTranslation', '')).startswith('Machine translation (zh to en)') and 'Original SHA-256' in str(r.metadata.get('/QTranslation')), 'provenance recorded in the properties')
    import hashlib
    h = hashlib.sha256(open(FX + 'zh_article.pdf', 'rb').read()).hexdigest()
    ok(h in str(r.metadata.get('/QTranslation')), "the original's SHA-256 in the properties matches the real original")
    raw = open(out, 'rb').read()
    ok(b'WenQuanYi' not in raw and b'CJK' not in raw, 'the old Chinese font is gone from the file bytes (pruned)')
    sh('pdftoppm', '-r', '70', '-png', out, SP + 'zh_out')
    ok(os.path.exists(SP + 'zh_out-1.png'), 'poppler renders the result')
    page.screenshot(path=SP + 'tr_result.png')

    # same-language and unsupported-pair errors
    page.select_option('#cvSrcLang', 'fr'); page.click('#cvGo'); page.wait_for_selector('#cvResult .result.bad', timeout=20000)
    ok('cannot translate' in page.inner_text('#cvResult'), 'unsupported language pair gives a clear message')
    page.select_option('#cvSrcLang', 'auto'); page.select_option('#cvTgtLang', 'es'); page.click('#cvGo'); page.wait_for_selector('#cvResult .result.bad', timeout=20000)
    ok('cannot translate' in page.inner_text('#cvResult'), 'zh to es not offered by the stand-in, reported plainly')
    # no translator at all
    page2 = ctx.new_page(); page2.goto('http://127.0.0.1:8765/index.html'); page2.evaluate('delete window.Translator')
    page2.click('.seg-btn[data-mode=convert]'); page2.click('#cvNav .cv-item[data-task=translate]')
    with page2.expect_file_chooser() as fc2: page2.click('#cvBrowse')
    fc2.value.set_files([FX + 'zh_article.pdf']); page2.wait_for_selector('.cv-file'); page2.click('#cvGo'); page2.wait_for_selector('#cvResult .result.bad', timeout=20000)
    ok('no built-in translator' in page2.inner_text('#cvResult'), 'a browser without the translator says so')
    ok(not errors, 'no page errors ' + str(errors[:2]))
    b.close()
import sys; sys.exit(1 if fails else 0)
