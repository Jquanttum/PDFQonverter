/* The installable-app files: the manifest is valid, every file the page loads is saved for offline use, and nothing listed is missing. */
const fs = require('fs'), path = require('path'), assert = require('assert');
const R = p => path.join(__dirname, '..', p);
let pass = 0, fail = 0;
function t(name, fn) { try { fn(); pass++; } catch (e) { fail++; console.log('FAIL ' + name + ': ' + e.message); } }
const html = fs.readFileSync(R('index.html'), 'utf8'), sw = fs.readFileSync(R('sw.js'), 'utf8'), man = JSON.parse(fs.readFileSync(R('manifest.webmanifest'), 'utf8'));
const listed = [...sw.matchAll(/^\s+'([^']+)',?$/gm)].map(m => m[1]);

t('manifest has the fields an installable app needs', () => {
  ['name', 'short_name', 'start_url', 'display', 'icons', 'theme_color', 'background_color'].forEach(k => assert(man[k], 'missing ' + k));
  assert.strictEqual(man.display, 'standalone'); assert(man.start_url.startsWith('./'), 'start_url must be relative so it works under /RepoName/');
});
t('manifest icons exist, include 192 and 512, and one is maskable', () => {
  man.icons.forEach(i => assert(fs.existsSync(R(i.src)), i.src + ' missing'));
  assert(man.icons.some(i => i.sizes === '192x192')); assert(man.icons.some(i => i.sizes === '512x512')); assert(man.icons.some(i => /maskable/.test(i.purpose)));
});
t('every script, stylesheet, icon and manifest the page loads is saved for offline use', () => {
  const refs = [...html.matchAll(/(?:src|href)="([^"#:]+)"/g)].map(m => m[1]).filter(x => !/^(data|http)/.test(x));
  assert(refs.length > 10);
  refs.forEach(r => assert(listed.includes(r), r + ' is not in the service worker list'));
});
t('every file in the list exists', () => listed.filter(f => f !== './').forEach(f => assert(fs.existsSync(R(f)), f + ' missing')));
t('the PDF reader worker, cmaps and standard fonts are all saved (needed offline)', () => {
  assert(listed.includes('lib/pdf.worker.min.js')); assert(listed.some(f => f.startsWith('lib/cmaps/'))); assert(listed.some(f => f.startsWith('lib/standard_fonts/')));
});
t('every lib file is listed (nothing the PDF engine loads at run time is missing)', () => {
  const walk = d => fs.readdirSync(R(d), { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(d + '/' + e.name) : [d + '/' + e.name]);
  walk('lib').forEach(f => assert(listed.includes(f), f + ' not listed'));
});
t('the service worker only handles same-origin GET requests, so documents and other sites are never touched', () => {
  assert(/req\.method !== 'GET'/.test(sw)); assert(/origin !== location\.origin/.test(sw));
});
t('the app registers the worker and does not do so from file://', () => {
  const a = fs.readFileSync(R('app.js'), 'utf8'); assert(/serviceWorker\.register\('sw\.js'\)/.test(a)); assert(/protocol === 'file:'/.test(a));
});
console.log('pwa.test.js: ' + pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
