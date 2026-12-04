# PDF Qonverter

[![tests](https://github.com/Jquanttum/PDFQonverter/actions/workflows/test.yml/badge.svg)](https://github.com/Jquanttum/PDFQonverter/actions/workflows/test.yml)
[![licence: MIT](https://img.shields.io/badge/licence-MIT-blue.svg)](LICENSE)
![version](https://img.shields.io/badge/version-0.6.1-informational)
![status: working prototype](https://img.shields.io/badge/status-working%20prototype-orange)

An offline PDF **editor, converter and file examiner** with a clean, Windows-11-style interface, built around the small details most tools skip:
**redaction that really removes the data**, **showing what is still hidden inside a file**, and **conversions that do not leak photo metadata**.

**Try it: [pdfqonverter.vercel.app](https://pdfqonverter.vercel.app)**. It runs in your browser and your files never leave your device. Click **Install app** to keep it on a PC or Android phone and use it with no internet.

> **Status: working prototype.** The features below are implemented and tested, but this is **not validated forensic software**, and findings are prompts for a closer look, not proof. See [Limitations](docs/LIMITATIONS.md).

![A PDF that looks like a plain invoice, with the Inspect tab showing it was saved twice](docs/screenshots/1-hidden-revisions.png)

| | |
|---|---|
| ![What a Word file keeps that Word does not show](docs/screenshots/2-office-inspector.png) | ![The printable case report](docs/screenshots/3-case-report.png) |
| *Office inspector: the deleted price, hidden text and a template path, all read from the file.* | *Case report: hashes, findings, every revision with its own hash, and a session log.* |
| ![Signature check showing the signed bytes changed](docs/screenshots/5-signature-check.png) | ![The same PDF before and after translation](docs/screenshots/6-translate-before-after.png) |
| *Signature check: a signed file whose covered bytes no longer match the signed hash.* | *Translate a PDF: the same file, text replaced in place, properties and links kept.* |
| ![Excel to PDF listing a hidden sheet before converting](docs/screenshots/4-excel-hidden-sheet.png) | <img src="docs/screenshots/7-phone-document.png" width="150" alt="Phone layout, document view"> <img src="docs/screenshots/8-phone-inspect.png" width="150" alt="Phone layout, Inspect panel"> |
| *Excel to PDF: a hidden sheet is listed before converting, not silently printed.* | *Phone layout: one panel at a time with a bottom bar.* |

## Contents
[What it does](#what-it-does) · [Ways to run it](#ways-to-run-it) · [Quick tour](#quick-tour) · [Limitations](#limitations-short-version) · [Documentation](#documentation) · [Tests](#tests) · [Contributing](#contributing) · [Licence](#licence)

## What it does

| Area | Highlights |
|---|---|
| **Edit** | Text, highlight, draw, box, image, drawn signature; page reorder, rotate, delete, insert; undo and redo. **Redact** removes content for real: the page is re-rendered with black boxes burned in, then the saved file is searched for the redacted text and the download is refused if any is found. |
| **Inspect (PDF)** | Every **hidden revision** still inside the file with its own SHA-256; metadata consistency; data after the final `%%EOF`; **digital signature check** (which bytes are covered, whether anything was added after signing, whether the signed bytes still match, RSA verification); a printable **case report** with hashes and a session log. |
| **Inspect (Office)** | Opens `.docx`, `.xlsx`, `.xlsm`, `.pptx` as the zip of XML they are, without running anything: deleted text and tracked changes, hidden text, sheets and slides, speaker notes, comments, leftover text, unreferenced parts, bytes after the zip, macro projects. |
| **Convert** | Images, text, Word and Excel to PDF; PDF to images, text, Word and Excel; Excel to CSV; CSV to Excel. Photo GPS and camera data are stripped losslessly; hidden spreadsheet content is reported; CSV is protected against formula injection. |
| **Translate** | Translates the text **inside the same PDF** using the browser's on-device translator, keeping pages, document properties, bookmarks and links so reference managers still read the file. Records the original's SHA-256. |
| **Everywhere** | Offline, installable (PC and Android), phone layout, light and dark themes, SHA-256 shown for every result, nothing uploaded. |

## Ways to run it

| How | Steps | Good for |
|---|---|---|
| **Open the link** | [pdfqonverter.vercel.app](https://pdfqonverter.vercel.app) in Chrome or Edge | A quick look, phones |
| **Install it as an app** | Click **Install app** at the bottom of the window, or use the browser's install option. Works with no internet after the first visit. | Daily use on a PC or Android phone |
| **Run from the folder** | Install Python 3, extract the project, double-click `start.bat` (Windows) or run `python server.py`. Opens at `http://127.0.0.1:8765`. | Locked-down computers with no internet |

Hosting your own copy (Vercel, GitHub Pages, any static host) is covered in [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md). No build step, no npm install needed to run it.

## Quick tour
1. Open `samples/invoice_edited.pdf`. It looks like a plain invoice for GHS 10,000.00.
2. Click **Inspect**. It says the file contains 2 saved revisions; open the revision list to see the earlier amount.
3. Switch to **Convert**, then **Inspect an Office file**, and drop `tests/fixtures/evidence.docx` to see deleted text a Word file still stores.
4. Click **Export case report** for one printable page.

A full walk-through for non-programmers is in [docs/USER_GUIDE.md](docs/USER_GUIDE.md).

## Limitations (short version)
- Not validated forensic software; a clean result is not proof of authenticity.
- The signature check does **not** check that a certificate is trusted or revoked, or who the signer really is, and does not verify ECDSA or RSA-PSS signatures.
- Translation is machine translation by the browser (Chrome 138+ on a computer; first use downloads a language pack). Equations, tables and bold/italic are not rebuilt, and the real translator is not exercised by the automated tests.
- No OCR, so scanned pages cannot be read or translated. Only modern Office formats. PDF to Excel is best effort. Word conversions are text-level.
- You cannot edit existing page text, only cover or redact it and place new text on top. Password-protected files are not supported.
- Tested in desktop Chromium and a Pixel 7 profile; not on physical phones, iPhone, Firefox or Safari.

The complete list is in [docs/LIMITATIONS.md](docs/LIMITATIONS.md).

## Documentation

| Document | For |
|---|---|
| [User guide](docs/USER_GUIDE.md) | Using every feature, step by step |
| [Reading the results](docs/FORENSIC_NOTES.md) | What each check shows, and what it does not |
| [Limitations](docs/LIMITATIONS.md) | The full honest list |
| [Privacy](docs/PRIVACY.md) | What is stored where, and when the network is used |
| [Architecture](docs/ARCHITECTURE.md) | How it is built, and why |
| [Testing](docs/TESTING.md) | How it is checked, against which programs, and what is not tested |
| [Deployment](docs/DEPLOYMENT.md) | Running and hosting it; releasing |
| [Roadmap](docs/ROADMAP.md) | Ideas, not promises |
| [Changelog](CHANGELOG.md) | What changed in each version |
| [Security policy](SECURITY.md), [Support](SUPPORT.md), [Third-party notices](THIRD_PARTY_NOTICES.md) | |

## Tests
```
npm install      # only the two packages the tests use; the app needs none
npm test         # the Node suites (also run by GitHub Actions on every push)
python tests/e2e/run_all.py   # browser suites, run by hand (see docs/TESTING.md for what they need)
```
Expected results come from programs that were not written for this project (poppler, LibreOffice, openpyxl, python-docx, pypdf, pyHanko, pdfsig), because tests that only compare the code with itself pass when the code is wrong. What is **not** tested is listed in [docs/TESTING.md](docs/TESTING.md).

## Contributing
Bug reports and small, careful pull requests are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) first (no frameworks, nothing leaves the device, say what a check does not prove, invented data only) and the [code of conduct](CODE_OF_CONDUCT.md). Report security problems privately as described in [SECURITY.md](SECURITY.md).

## Citing
A [CITATION.cff](CITATION.cff) file is included; GitHub shows a "Cite this repository" button from it.

## Licence
PDF Qonverter's own code is MIT licensed, see [LICENSE](LICENSE). It includes pdf.js (Apache-2.0) and pdf-lib (MIT) unchanged in `lib/`; see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
