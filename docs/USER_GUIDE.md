# User guide

For people who just want to use it. No programming needed.

## Opening the app
- **Easiest:** open https://pdfqonverter.vercel.app in Chrome or Edge.
- **Keep it on your computer or phone:** click **Install app** at the bottom of the window (or use the install icon in the address bar; on Android: menu, "Install app"). After the first visit it works with no internet.
- **From the folder (no internet at all):** install Python 3, extract the project, double-click `start.bat` (Windows) or run `python server.py`.

Nothing you open is uploaded. Everything happens inside your browser.

## The two modes
The switch at the top has **Edit** (work on one PDF) and **Convert** (change formats, translate, examine other files).

## Edit mode
1. Click **Open**, or drop a PDF onto the window. (Keyboard: Ctrl+O.)
2. Pick a tool and click or drag on the page:
   - **Text**: click, type. Double-click text to change it.
   - **Highlight**, **Draw**, **Box**: mark up.
   - **Image**: place a picture. **Sign**: draw a signature once; it stays only in your browser.
   - **Cover**: draws a white box. **The text underneath is still in the file.**
   - **Redact**: real removal, see below.
   - **Select**: click an item to move, resize or delete it. Ctrl+Z undoes, Ctrl+Y redoes.
3. The left strip shows page thumbnails. Drag to reorder, and use the page buttons to rotate, delete, add a blank page or add pages from another PDF.
4. Click **Save** (Ctrl+S). Choose whether to remove the document properties. Save writes your marks into the pages.

### Redaction, step by step
1. Choose **Redact** and drag a box over what must disappear.
2. Click **Save**. The pages with redaction boxes are turned into pictures with the black boxes burned in, so the covered text no longer exists in the file.
3. The app then re-opens its own saved file and searches it for the redacted words. If it finds any, it refuses to give you the file. If you see the download, the check passed.
4. Trade-off: a redacted page loses its selectable text. Other pages are untouched.

## The Inspect tab
Open a PDF, then click **Inspect** (on a phone use the **Inspect** button at the bottom). It shows:
- **File**: size, PDF version and the **SHA-256** fingerprint of the file as you opened it.
- **Findings**: plain-language notes, such as "This file contains 2 saved revisions".
- **Metadata**: author, producer, dates, and whether they look consistent.
- **Revisions**: every saved version still inside the file, each with its own SHA-256. You can compare a revision with the previous one, or open it as its own document.
- **Digital signatures**: for signed files, who signed, which part of the file is covered, whether anything was added after signing, and whether the signed part still matches.
- **Case report**: type a case reference and your name if you wish, and click **Export case report** to get one printable page. Open it in a browser and use Print to save it as a PDF.

Read `FORENSIC_NOTES.md` before you rely on any finding.

## Convert mode
Choose an item on the left (on a phone, swipe the strip at the top), add your file, set the options and click the green button. Every result shows its own SHA-256 and the SHA-256 of the file it came from.

| Group | Item | What it does |
|---|---|---|
| Make a PDF | Images to PDF | Photos to a PDF. Camera details and GPS location are removed, without re-compressing the picture. |
| | Text to PDF | Pasted or .txt text to a PDF |
| | Word to PDF | .docx to PDF (text level) |
| | Excel to PDF | .xlsx to a table printout. Hidden sheets, rows and columns are listed and left out unless you ask. |
| Take a PDF apart | PDF to images | PNG or JPG pages (a zip if several) |
| | PDF to text | .txt, with or without the PDF's line breaks |
| | PDF to Word | .docx rebuilt from headings and paragraphs |
| | PDF to Excel | Finds tables in text-based PDFs (best effort) |
| Spreadsheets | Excel to CSV | One CSV per sheet, protected against formula injection |
| | CSV to Excel | Real numbers and dates, header row frozen |
| Languages | Translate a PDF | Translates the text inside the same PDF (see below) |
| Examine a file | Inspect an Office file | Reads a .docx, .xlsx, .xlsm or .pptx and reports what Office would not show |

### Translate a PDF
1. Use **Chrome 138 or newer on a computer**. Other browsers and some phones do not have the translator.
2. Choose **Translate a PDF**, add the file and leave "Translate from" on automatic (or pick the language).
3. Choose the language to translate into and click **Translate**. The first time you use a language pair, Chrome downloads a language pack once (this needs internet). Keep the tab open.
4. Download the result. It is named like `article (en).pdf`. The original is never changed.
5. The result keeps the pages, document properties, bookmarks and links, so a reference manager such as Mendeley or Zotero still reads the same details. The translated text is selectable. A property called `QTranslation` records the original's SHA-256, and page 1 can carry a small "machine translation" note.
6. It is machine translation. Check anything that matters against the original. Greek letters and some symbols turn into `?`, and tables and equations are not rebuilt.

### Inspect an Office file
Drop a .docx, .xlsx, .xlsm or .pptx. Nothing is opened in Office and no macro runs. You get the deleted text still stored in a Word file, hidden text, comments and their authors, hidden sheets and slides, speaker notes, leftover text from deleted Excel cells, and signs of how the file was put together. Export it as a case report.

## Phone and tablet
On a narrow screen the app shows one panel at a time. Use the bottom bar: **Document**, **Pages**, **Edit**, **Inspect**. Dragging a finger over a page scrolls it; to move an annotation, choose a drawing tool first. The phone is best for reading, inspecting and converting.

## Keyboard shortcuts
| Keys | Action |
|---|---|
| Ctrl+O | Open a PDF |
| Ctrl+S | Save |
| Ctrl+Z, Ctrl+Y (or Ctrl+Shift+Z) | Undo, redo |
| Delete or Backspace | Delete the selected item |
| V, T, H, P, R, W, X, I, S | Select, Text, Highlight, Draw, Box, Cover, Redact, Image, Sign |
| + and - | Zoom in and out |
| Esc | Deselect and return to Select |

## If something goes wrong
- **A page will not open:** the file may be password protected (not supported) or damaged.
- **"This browser has no built-in translator":** use Chrome 138+ on a computer.
- **The text from a scanned PDF is empty:** scanned pages are pictures, and this tool has no OCR.
- **The installed app shows old behaviour:** open it once with internet; it refreshes itself.
- Still stuck: see `SUPPORT.md`.
