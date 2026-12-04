# Reading the results: what each check does and does not show

This tool is a **working prototype**. It has not been validated as forensic software, and it is not a substitute for a qualified examiner, a validated tool, or a proper chain of custody. Treat every finding as a reason to look closer, never as a verdict.

## General rules
- **Hashes** (SHA-256) identify the exact bytes of a file. They show that two files are identical, not who made them or when. The time stamps in reports come from the computer's clock.
- **Metadata is easy to change.** Author, dates and "producer" can be set to anything. Metadata that disagrees with itself is worth noting; metadata that agrees proves nothing.
- **A clean result is not proof of authenticity.** The tool looks for specific, known traces. Absence of a trace is not absence of tampering.
- **Quote, then verify.** Each finding says what it found in the file so you can check it with another program.

## PDF: hidden revisions
- **What it is:** a PDF can be saved by appending changes (an "incremental save") so the earlier version stays inside the file. A normal viewer shows only the latest.
- **How it is found:** the scanner counts `%%EOF` markers that follow a real `startxref` pointer, which avoids counting stray bytes, and it handles the two-EOF layout of linearized files.
- **Each revision gets its own SHA-256:** the file from byte 0 to that revision's `%%EOF`. You can extract that range elsewhere and confirm the hash.
- **What it does not show:** why a revision exists. Several revisions are normal for signed files, filled forms and files edited in some programs. A file rewritten from scratch (which is what this tool's own Save does) keeps no earlier revisions, so a single revision does not mean the file was never edited.

## PDF: data after the final %%EOF
Viewers ignore bytes after the last end-of-file marker. They can be harmless padding, a leftover, or hidden data. The report gives their size and SHA-256 and does not interpret them.

## PDF: metadata consistency
Flags a modification date before the creation date, dates in the future, and the Info dictionary and XMP packet disagreeing. A changed "producer" between revisions means different software saved them, which is worth a question but is often innocent.

## Digital signatures
- **Byte range:** a signature covers certain byte ranges. Bytes outside them were added after signing. The tool states how many, and whether a later signature covers them (normal when several people sign one after another).
- **Hash check:** the covered bytes are hashed and compared with the hash stored inside the signature. A mismatch means something inside the signed part changed.
- **Signature maths (RSA):** the signature is verified against the public key in the certificate stored in the file. A pass shows that someone holding that key signed that hash.
- **Other checks:** claimed signing time against the certificate's dates, a signing time in the future, signing times that disagree, and non-zero bytes in the padding after the signature value (data can be hidden there without breaking the signature).
- **NOT checked:** that the certificate is trusted or chains to a known authority, whether it was revoked, who the signer really is, timestamp tokens, and ECDSA or RSA-PSS signatures (shown as "not checked"). A self-signed certificate verifies perfectly and means nothing about identity.
- **Checked against:** files signed with pyHanko and compared with poppler's `pdfsig`.

## Redaction
- **Cover** is a white box; the text stays in the file and can be copied out. The tool says so.
- **Redact** rasterizes the page with black boxes burned in, so the covered content does not exist in the saved file. The app then searches its own output for the redacted text and refuses to give you the file if it finds any.
- **Limit:** the check looks for the words you redacted in the text layer and bytes. It cannot know about information that is still visible elsewhere (for example the same name in an unredacted caption).

## Office files (.docx, .xlsx, .xlsm, .pptx)
- **Tracked changes and deleted text:** Word keeps deleted text inside the file. Shown by author and date where stored.
- **Hidden content:** hidden text, hidden and "very hidden" sheets, hidden rows and columns, hidden slides, speaker notes, comments with authors.
- **Leftovers:** text in an Excel workbook's shared strings that no cell uses any more.
- **Container details:** parts nothing points to, duplicate part names, bytes after the end of the zip, macro projects, embedded objects, stored preview pictures, and paths from someone's computer.
- **Properties:** author, last saved by, editing time, revision number, company, template, custom properties. All of these can be set to anything.
- **Limits:** modern formats only (no .doc, .xls, .ppt), no password-protected files, and the XML is read with simple pattern matching, so unusual files can be missed. A finding such as an unreferenced part or a late part date is a prompt, not proof.

## Photos in the Images to PDF conversion
A PDF made from a JPEG normally embeds the JPEG as it is, including camera model, time stamps and GPS location. This tool removes EXIF, XMP, IPTC and comments without re-compressing, keeps the colour profile, and tells you how many photos had a GPS location.

## Spreadsheets
- Hidden sheets, rows and columns are reported, not silently printed or dropped.
- A workbook written by a program and never calculated (formulas with no stored result) is flagged.
- The 1904 date system and Excel's fake 29 February 1900 are handled.
- CSV output is protected against formula injection: a text cell starting with `=`, `+`, `-` or `@` gets a leading apostrophe.

## Translation
- The result is a **new file with a new hash**. It records the language pair, the date and the original's SHA-256 in its properties.
- It is **machine translation** by the browser. It is not a certified translation and is not evidence of what the original says.
- The old text is removed from the page and the tool checks the saved file's text layer for it before allowing a download.

## The case report
One self-contained, printable page with the hashes, findings, metadata, revisions and a log of what was done in the session. It has no scripts and no external resources, and everything taken from the examined file is escaped. The log lives only in the open browser tab, so export before closing it. The report states what it does not prove.
