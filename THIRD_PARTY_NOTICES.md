# Third-party notices

PDF Qonverter's own code is MIT licensed (see `LICENSE`). It ships these third-party files unchanged in `lib/`. Their licences are kept next to them or in `licenses/`.

| Component | Version | Used for | Licence | Where |
|---|---|---|---|---|
| [pdf.js](https://github.com/mozilla/pdf.js) (`pdf.min.js`, `pdf.worker.min.js`) | 3.11.174 | Reading and rendering PDFs, extracting text | Apache-2.0 | `licenses/pdfjs-LICENSE.txt` |
| pdf.js character maps (`lib/cmaps/`) | 3.11.174 | Reading Chinese, Japanese and Korean text in PDFs | Adobe CMap licence (BSD-style), distributed with pdf.js | pdf.js repository, `external/bcmaps` |
| pdf.js standard fonts (`lib/standard_fonts/`) | 3.11.174 | Drawing PDFs that use the 14 standard fonts without embedding them | Foxit font licence and Liberation fonts (SIL OFL 1.1) | `lib/standard_fonts/LICENSE_FOXIT`, `lib/standard_fonts/LICENSE_LIBERATION` |
| [pdf-lib](https://github.com/Hopding/pdf-lib) (`pdf-lib.min.js`) | 1.17.1 | Writing and rewriting PDFs | MIT | `licenses/pdf-lib-LICENSE.md` |

Development and test tooling that is **not** shipped with the app: Node.js, Playwright, poppler, LibreOffice, openpyxl, python-docx, pypdf, reportlab, Pillow, pyHanko and `cryptography`. They are used only to build test files and to check the app's output.

The Chinese test article in `tests/fixtures/zh_article.pdf` is drawn with the WenQuanYi Zen Hei font, embedded as a subset. The text in it is invented.

If you spot a missing or wrong notice, please open an issue.
