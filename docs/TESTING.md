# Testing

## Principle
Tests that compare the code with itself pass even when the code is wrong. Wherever possible the expected result comes from a **program that was not written for this project**. That is how real bugs were found (an Excel number-format bug, wrong expectations in my own tests), and it is why fixtures are made by other tools.

| Area | Checked against |
|---|---|
| PDF text, page count, properties, rendering | poppler (`pdftotext`, `pdfinfo`, `pdftoppm`), pypdf |
| Word and Excel output | LibreOffice, python-docx, openpyxl |
| Excel input files | workbooks written by LibreOffice and openpyxl |
| Digital signatures | files signed by pyHanko; verdicts compared with poppler `pdfsig` |
| Table PDF | reportlab |
| Photos | EXIF read back with Pillow |
| Translation | a stand-in translator plus poppler and pypdf on the result |
| Offline use | Chromium with the network switched off |

## Node suites (fast, run in CI)
```
npm install
npm test
```
Suites: `engine`, `converter`, `sheets`, `report`, `office`, `signatures`, `translate`, `pwa`, plus a docs check (links, version numbers). They need Node 18+ and the two dev packages `pdf-lib` and `pdfjs-dist`. GitHub Actions runs them on every push and pull request (`.github/workflows/test.yml`).

## Browser suites (run by hand)
```
pip install playwright pillow openpyxl python-docx reportlab pypdf
playwright install chromium
python tests/e2e/run_all.py
```
Also needed on the machine: poppler (`pdftotext`, `pdfinfo`, `pdftoppm`) and LibreOffice (`soffice`). The runner starts the local server if nothing is listening on port 8765. Set `QPDF_CHROME` to use an installed Chrome, and `QPDF_E2E_OUT` to keep screenshots and downloads.

Suites: editor, convert, excel, report, office, signature, mobile (a Pixel 7 profile), translate and pwa (offline).

## Regenerating fixtures
Fixtures are committed, so you only need these to change them.
- `tests/fixtures/make_xlsx_fixtures.py`, `make_office_fixtures.py`, `make_table_pdf.py`
- `tests/fixtures/make_signed_fixtures.py` needs `reportlab`, `cryptography`, `pyhanko` and poppler's `pdfsig`. It builds throwaway self-signed identities with invented names.
- `tests/fixtures/make_translate_fixtures.py` needs `reportlab` and a CJK TrueType font (set `QPDF_CJK_FONT` if the default path is missing).
All names, numbers and text in fixtures are invented.

## What is not tested
- The **real browser translator**: it needs a language-pack download. Only the stand-in is tested, so translation quality is unverified.
- **Physical phones and iPhone**: only a Pixel 7 profile in headless Chrome, and offline behaviour with the network off.
- **Mendeley and Zotero themselves**: what is verified is that properties, bookmarks, links and the DOI text are preserved, which is what they read.
- Browsers other than Chromium.
- Large or unusual real-world files beyond the fixtures. Expect surprises and report them.
- The browser suites are not run in CI.
