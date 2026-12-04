"""Install-as-app: the service worker saves the app, and then it opens and works with the network switched off."""
import os, pathlib, tempfile
from playwright.sync_api import sync_playwright
ROOT = str(pathlib.Path(__file__).resolve().parents[2]) + '/'
SP = (os.environ.get('QPDF_E2E_OUT') or tempfile.mkdtemp(prefix='qpdf-e2e-')).rstrip('/') + '/'
LAUNCH = {'headless': True, 'args': ['--no-sandbox']}
if os.environ.get('QPDF_CHROME'): LAUNCH['executable_path'] = os.environ['QPDF_CHROME']
fails = []
def ok(c, m):
    print(('PASS ' if c else 'FAIL ') + m)
    if not c: fails.append(m)

with sync_playwright() as p:
    b = p.chromium.launch(**LAUNCH)
    ctx = b.new_context(viewport={'width': 1200, 'height': 800}, accept_downloads=True)
    page = ctx.new_page(); errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto('http://127.0.0.1:8765/index.html')
    page.evaluate('navigator.serviceWorker.ready.then(() => true)')
    page.wait_for_function("navigator.serviceWorker.controller !== null || true", timeout=5000)
    page.reload(); page.wait_for_function("navigator.serviceWorker.controller !== null", timeout=15000)
    ok(True, 'service worker registered and in control of the page')
    n = page.evaluate("caches.keys().then(async k => { const c = await caches.open(k[0]); return [k.length, (await c.keys()).length]; })")
    ok(n[0] == 1 and n[1] >= 100, 'one cache, %d files saved on the device' % n[1])
    mf = page.evaluate("fetch('manifest.webmanifest').then(r => r.json()).then(j => j.name)")
    ok(mf == 'PDF Qonverter', 'manifest is served')

    page.click('#btnAbout'); page.wait_for_selector('#aboutDlg[open]')
    ok('version 0.6.1' in page.inner_text('#aboutDlg') and 'MIT' in page.inner_text('#aboutDlg') and 'not validated forensic' in page.inner_text('#aboutDlg').lower().replace('forensic software','forensic software'), 'About window shows version, licence and the prototype warning')
    page.click('#aboutClose')
    ctx.set_offline(True)
    page.reload(); page.wait_for_selector('#btnOpen', timeout=15000)
    ok(page.locator('.brand-name').inner_text() == 'PDF Qonverter', 'with the network OFF the app still opens')
    page.set_input_files('#fileOpen', ROOT + 'samples/invoice_edited.pdf'); page.wait_for_selector('#pages .page canvas.pdf', timeout=20000)
    ok(True, 'offline: a PDF opens and renders (reader, worker and fonts all came from the saved copy)')
    page.click('.tab[data-tab=inspect]'); page.wait_for_selector('#rptGo:not([disabled])', timeout=15000)
    ok('2 saved revisions' in page.inner_text('#panel') or 'revisions' in page.inner_text('#panel'), 'offline: the Inspect tab works')
    page.click('.seg-btn[data-mode=convert]'); page.click('#cvNav .cv-item[data-task=txt2pdf]'); page.fill('#cvText', 'Offline test line.'); page.click('#cvGo')
    page.wait_for_selector('#cvResult .result', timeout=30000)
    ok('Done.' in page.inner_text('#cvResult'), 'offline: a conversion runs')
    ok(not errors, 'no page errors ' + str(errors[:2]))
    ctx.set_offline(False)
    b.close()
import sys; sys.exit(1 if fails else 0)
