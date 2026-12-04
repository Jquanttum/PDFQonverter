# Contributing

Thank you for looking. Bug reports and small, careful pull requests are welcome.

## Ground rules
- **No frameworks and no build step.** The app is plain HTML, CSS and JavaScript so it runs from a folder on a locked-down computer. Please do not add a bundler, a UI library or a package that the app needs at run time. Libraries are vendored in `lib/` and need a licence entry in `THIRD_PARTY_NOTICES.md`.
- **Nothing leaves the device.** No analytics, no remote fonts or scripts, no network calls with document data.
- **Say what a check does not prove.** Every finding quotes what it found in the file, and states its limits. A new check that sounds more certain than it is will not be merged.
- **Invented data only.** Test files, screenshots and issues must not contain real people's documents, names or case details.

## Setting up
1. Install Node 18 or newer and Python 3.
2. `npm install` (this installs only the two packages the tests use to read and write PDFs).
3. `python server.py` and open http://127.0.0.1:8765.

## Before you open a pull request
- `npm test` passes (all the Node suites).
- If you changed the interface, run the browser tests: `python tests/e2e/run_all.py` (needs Playwright, poppler, LibreOffice and a few Python packages, see `docs/TESTING.md`).
- New behaviour comes with a test. Where you can, check it against a program you did not write (poppler, LibreOffice, openpyxl, pypdf) and not only against this code. Most real bugs found so far were caught that way.
- If you add or rename a file the page loads, add it to the list in `sw.js` (a test checks this), and update the version in `sw.js`, `package.json`, `CITATION.cff` and `CHANGELOG.md` when you cut a release.
- Update `README.md` or `docs/` if the behaviour a user sees changes, and add a line to `CHANGELOG.md`.
- Keep the change small and say what problem it fixes.

## Reporting a bug
Use the bug template. The most useful thing is a small file that shows the problem, made from invented content. For anything that could be used to hide tampering or leak data, follow `SECURITY.md` instead.

## Style
Two spaces, semicolons, `var`/function style that matches the existing files, comments that explain why. Pure logic goes in the DOM-free modules (`engine.js`, `converter.js`, `sheets.js`, `office.js`, `signatures.js`, `translate.js`, `report.js`) so it can be tested in Node; the `*-ui.js` and `app.js` files hold the interface.
