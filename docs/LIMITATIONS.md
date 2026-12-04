# Limitations (the full honest list)

**Maturity:** working prototype. Not validated forensic software. Findings are prompts for a closer look, not verdicts or proof.

## Editor
- You cannot edit the existing text of a page. You can cover or redact it and place new text on top.
- Password-protected PDFs are not supported.
- Form fields and page links are kept only if a page is copied as-is. Form filling is not implemented.
- The viewer has no text layer: you cannot select or copy text while viewing.
- Saving rebuilds the file as one clean revision; earlier revisions and XMP are not carried over.
- A redacted page loses its text layer and is stored as a JPEG at about 216 dpi.
- On a touch screen, dragging over a page scrolls it, so moving an annotation by finger works best after choosing a drawing tool.

## Digital signatures
- Not checked: certificate trust or chain, revocation, who the signer really is, timestamp tokens, ECDSA and RSA-PSS signatures.
- A valid result means the bytes are unchanged since someone holding that key signed them. Nothing more.

## Converter
- **Word conversions are text-level.** Pictures, headers, footers, numbering styles, fonts and exact layout are not reproduced; tables use equal-width columns; numbered lists become bullets. For a faithful layout use Word's own Save as PDF.
- No OCR: scanned pages cannot be turned into text or translated.
- Added or converted text uses standard PDF fonts, so Latin characters only; other characters become `?` and are counted.
- Only `.docx` (not `.doc`). Excel: `.xlsx` and `.xlsm` only (no `.xls`, `.xlsb`, or password-protected workbooks); macros are never run.
- Excel to PDF is a clean table print: theme and indexed colours, borders, conditional formatting, charts, pictures and multi-row merged cells are not reproduced.
- **PDF to Excel is best effort:** columns come from gaps in the text; it does not read ruled lines or OCR, and can split or join columns wrongly.
- CSV to Excel recognises only year-month-day dates.
- HEIC photos cannot be read by browsers; export them as JPEG first.
- Multi-column PDF pages may read across columns in PDF to text and PDF to Word.
- Very large pages are rendered at reduced resolution; you are told when that happens.

## Translation
- Machine translation by the browser's on-device translator; quality depends on it and is not verified by this project's tests.
- Needs Chrome 138 or newer on a computer, and a one-time language-pack download (internet). Android Chrome may not offer it.
- Target languages use Latin letters only. Greek letters, maths symbols and some punctuation become `?` (counted and reported).
- Equations, tables, bold and italics are not rebuilt; text is re-laid-out in the original space and may be shrunk to fit.
- Scanned pages are not translated. A digital signature on the original does not carry over. The structure tree used for accessibility tagging is dropped on rewritten files.
- One-line titles and captions may extend into free space to the right; paragraphs stay in their column.

## Office inspector
- Modern formats only; no password-protected files; plain pattern matching over the XML, so unusual files may be missed. Properties can be set to anything.

## Platforms
- Tested in Chromium (desktop) and a Pixel 7 profile. Other modern browsers should work but are untested. iPhone "Add to Home Screen" is untested.
