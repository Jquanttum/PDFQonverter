# Changelog

## 0.6.1 - 2026-12-04
- Project documentation: rewritten README, user guide, reading-the-results notes, limitations, privacy, architecture, testing and deployment guides, roadmap.
- Project files: contributing guide, code of conduct, security policy, support, issue and pull request templates, citation file, third-party notices, editor and line-ending settings, social preview image.
- In the app: an About window (version, licence, status, links); one place for the version number (`version.js`), also used in case reports (the Office report had still said 0.3).
- New screenshots: signature check, translation before and after, phone layout. A test now checks that version numbers agree and every Markdown link works.

## 0.6.0 - 2026-12-04
- Installable app: web manifest, icons and a service worker, so it can be installed on a PC or Android phone and works with no internet after the first visit. README now lists three ways to run it and how to host it on GitHub Pages or Vercel.

## 0.5.0 - 2026-11-28
- Translate a PDF: translates the text in place using the browser's on-device translator while keeping the file's pages, properties, bookmarks and links; records the original's hash; checks that the old text is gone.

## 0.4.1 - 2026-11-27
- Phone layout (under 700 px): bottom navigation, swipeable tool and conversion strips, touch scrolling over pages, finger-sized targets. Fixes tool icons disappearing on screens narrower than 980 px. Adds `vercel.json` for hosting.

## 0.4.0 - 2026-11-24
- Digital signature check (Inspect tab and case report): for each signature, the byte ranges it covers, whether anything was added after signing, whether the covered bytes still match the signed hash, RSA signature verification against the certificate inside the file, signer and certificate details, signing-time and padding checks. Does not check certificate trust, revocation or ECDSA/RSA-PSS signatures.

## 0.3.0 - 2026-11-23
- Excel conversions: Excel to PDF, Excel to CSV, CSV to Excel, PDF to Excel (hidden sheets, rows and columns reported; formula-injection protection; leading zeros kept; 1904 dates handled).
- Case report: one printable page with hashes, findings, per-revision hashes and a session activity log.
- Office file inspector for .docx, .xlsx, .pptx: tracked changes and deleted text, hidden text, hidden sheets and slides, speaker notes, leftover strings, container oddities.
- Browser tests moved into `tests/e2e`, with a runner.

## 0.2.0 - 2026-11-22
- Convert mode: images, text and Word to PDF; PDF to images, text and Word. Photo metadata (including GPS) is removed losslessly when building PDFs.

## 0.1.0 - 2026-11-21
- Offline PDF editor: mark-up, page management, true redaction with verification, Inspect tab (hidden revisions, metadata checks, SHA-256).
