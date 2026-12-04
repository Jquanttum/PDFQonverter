/* Documentation checks: version numbers agree, required files exist, and every relative link in every Markdown file points at a real file. */
const fs = require('fs'), path = require('path'), assert = require('assert');
const ROOT = path.join(__dirname, '..'), R = p => path.join(ROOT, p);
let pass = 0, fail = 0;
function t(name, fn) { try { fn(); pass++; } catch (e) { fail++; console.log('FAIL ' + name + ': ' + e.message); } }
const pkg = JSON.parse(fs.readFileSync(R('package.json'), 'utf8')), V = pkg.version;

t('version numbers agree (package.json, version.js, sw.js, CITATION.cff, CHANGELOG, README badge)', () => {
  assert(new RegExp("QVERSION = '" + V.replace(/\./g, '\\.') + "'").test(fs.readFileSync(R('version.js'), 'utf8')), 'version.js');
  assert(fs.readFileSync(R('sw.js'), 'utf8').includes("'qonverter-" + V + "'"), 'sw.js VERSION');
  assert(new RegExp('^version: ' + V.replace(/\./g, '\\.') + '$', 'm').test(fs.readFileSync(R('CITATION.cff'), 'utf8')), 'CITATION.cff');
  assert(new RegExp('^## ' + V.replace(/\./g, '\\.') + ' - ', 'm').test(fs.readFileSync(R('CHANGELOG.md'), 'utf8')), 'CHANGELOG has an entry for the version');
  assert(fs.readFileSync(R('CHANGELOG.md'), 'utf8').match(/^## (\d+\.\d+\.\d+)/m)[1] === V, 'newest CHANGELOG entry is the current version');
  assert(fs.readFileSync(R('README.md'), 'utf8').includes('version-' + V + '-'), 'README badge');
});
t('package.json has the metadata a public project needs', () => {
  ['name', 'version', 'description', 'license', 'repository', 'homepage', 'bugs', 'keywords', 'author'].forEach(k => assert(pkg[k], 'missing ' + k));
});
t('the files a public project is expected to have are present', () => {
  ['README.md', 'LICENSE', 'CHANGELOG.md', 'CONTRIBUTING.md', 'CODE_OF_CONDUCT.md', 'SECURITY.md', 'SUPPORT.md', 'CITATION.cff', 'THIRD_PARTY_NOTICES.md', '.gitignore', '.gitattributes', '.editorconfig',
    '.github/workflows/test.yml', '.github/PULL_REQUEST_TEMPLATE.md', '.github/ISSUE_TEMPLATE/bug_report.yml', '.github/ISSUE_TEMPLATE/feature_request.yml', '.github/ISSUE_TEMPLATE/config.yml',
    'docs/USER_GUIDE.md', 'docs/FORENSIC_NOTES.md', 'docs/LIMITATIONS.md', 'docs/PRIVACY.md', 'docs/ARCHITECTURE.md', 'docs/TESTING.md', 'docs/DEPLOYMENT.md', 'docs/ROADMAP.md', 'docs/social-preview.png',
    'licenses/pdfjs-LICENSE.txt', 'licenses/pdf-lib-LICENSE.md'].forEach(f => assert(fs.existsSync(R(f)), f + ' missing'));
});
t('the README links to every document in docs/', () => {
  const readme = fs.readFileSync(R('README.md'), 'utf8');
  fs.readdirSync(R('docs')).filter(f => f.endsWith('.md')).forEach(f => assert(readme.includes('docs/' + f), 'README does not link docs/' + f));
});
function mdFiles(dir, out) {
  fs.readdirSync(dir, { withFileTypes: true }).forEach(e => {
    if (['node_modules', '.git', 'lib', '_lo'].includes(e.name)) return;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) mdFiles(p, out); else if (e.name.endsWith('.md') && !p.includes(path.join('licenses', ''))) out.push(p);
  });
  return out;
}
t('every relative link in every Markdown file points at a real file', () => {
  const bad = [];
  mdFiles(ROOT, []).forEach(f => {
    const text = fs.readFileSync(f, 'utf8').replace(/```[\s\S]*?```/g, '');
    [...text.matchAll(/\]\(([^)\s]+)\)/g)].forEach(m => {
      const link = m[1].split('#')[0]; if (!link || /^(https?:|mailto:)/.test(link)) return;
      if (!fs.existsSync(path.resolve(path.dirname(f), link))) bad.push(path.relative(ROOT, f) + ' -> ' + link);
    });
  });
  assert.strictEqual(bad.length, 0, bad.join('; '));
});
t('every screenshot in docs/screenshots is used by the README', () => {
  const readme = fs.readFileSync(R('README.md'), 'utf8');
  fs.readdirSync(R('docs/screenshots')).forEach(f => { assert(readme.includes(f), f + ' unused'); });
});
console.log('docs.test.js: ' + pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
