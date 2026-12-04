# How it is built

Plain HTML, CSS and JavaScript. No framework, no bundler, no build step, no run-time package. It runs from any static file host or from a folder.

## Layers
```
index.html + style.css          page and Fluent-style layout (light and dark)
app.js          editor UI: viewer, tools, undo, page management, Inspect tab, save flow, About, install
convert-ui.js   Convert UI: twelve items, file handling, progress, results, translation driver
------------------------------------------------------------  DOM-free logic, runs in Node too (UMD)
engine.js       revision scanner, metadata checks, rotation maths, output PDF builder
converter.js    zip reader/writer, .docx, text layout, JPEG EXIF parser and lossless stripper, page ranges
sheets.js       .xlsx reader/writer, Excel number and date formats, CSV, Excel to PDF layout, PDF table detection
office.js       Office inspector (zip directory, relationships, tracked changes, hidden content, leftovers)
signatures.js   /ByteRange coverage, small DER/CMS reader, digest and RSA checks (Web Crypto passed in)
translate.js    text blocks, fitting, in-place page rewrite, pruning of old content
report.js       printable case report builder
------------------------------------------------------------
lib/            pdf.js 3.11.174 (read, render), pdf-lib 1.17.1 (write)
sw.js, manifest.webmanifest, icons/   installable app and offline copy
server.py, start.bat                  local launcher (127.0.0.1 only)
```
The DOM-free modules take their inputs as bytes and plain objects and return plain objects, so every rule can be tested in Node without a browser. Anything that needs a browser (canvas, Web Crypto, the translator) is passed in or lives in the `*-ui.js` and `app.js` files.

## Why a local server exists
Browsers refuse to start pdf.js's background worker from a `file://` address. `server.py` serves the folder on 127.0.0.1 only. On Vercel or GitHub Pages the same files are served over HTTPS and no launcher is needed.

## Decisions worth knowing
- **Annotations live in view space** (as displayed). The engine converts to PDF space for each of the four page rotations. Tests confirm text lands upright on 0, 90, 180 and 270 degree pages.
- **Redaction is rasterization, not stream editing.** Removing text by editing content streams is easy to get subtly wrong; a rendered picture cannot leak what it does not contain. The saved file is then re-opened and searched.
- **Save rebuilds the file** as one clean revision, so earlier revisions and XMP are not carried over (deliberately: a saved copy should not hide old versions).
- **Translation edits the original file in place** rather than building a new one, so document properties, bookmarks, links, page labels and untouched pages survive. Only pages with text to translate are redrawn (picture plus real text), the old page content is deleted, and `prune` removes every object no longer reachable so the old text is not left in the bytes.
- **Docx and xlsx are read from the file format directly** (zip of XML, inflated with the browser's `DecompressionStream`), so no Office library is needed.
- **PDF text is regrouped by position and size:** fragments on one baseline become a line, large text a heading, a larger vertical gap a new paragraph.
- **Examined content is always escaped** before display or inclusion in a report.
- **Offline copy:** `sw.js` saves the app's own files and serves them first, refreshing quietly when online. It handles only same-origin GET requests.

## Data flow of a typical examination
open file -> bytes in memory -> `engine.scanRevisions` and `analyseMetadata` -> `signatures.analyse` (hashing through Web Crypto) -> findings shown in the Inspect tab -> optional `report.build` -> one HTML file downloaded. No step involves a network request.

## Version numbers
The version appears in `package.json`, `sw.js`, `CITATION.cff`, `CHANGELOG.md` and the About window. A test checks they agree.
