# Security policy

## What this project is
PDF Qonverter opens documents you give it, including files you may not trust. It runs in your browser, with no server of its own, and sends nothing anywhere. Hosted copies (for example pdfqonverter.vercel.app) only serve the app's files.

## What counts as a security problem
- A crafted PDF, Office file, image or CSV that makes the app run script, change what a report says, leak the file's contents, or read files it should not.
- Anything that makes the app send data to another server.
- A bug that makes redaction leave the redacted text in the saved file, or that makes the redaction check pass when it should refuse.
- A hosted copy serving files that are different from the repository.

Wrong or missing findings (a hidden revision that was not reported, a signature shown as intact when it was altered) are important bugs too. Please report them as normal issues unless they can be used to hide tampering on purpose, in which case use the private route below.

## How to report
Use GitHub's private route: on the repository page open **Security**, then **Report a vulnerability**. Please include the app version (shown in About), the browser, and, if you can share it safely, a small file that shows the problem. Do not attach real personal or confidential documents.

You can expect an acknowledgement within about a week. This is a small volunteer project, so fixes are made as time allows, and there is no bug bounty.

## What is already done
- Everything that comes out of an examined file (names, metadata, paths, comments) is escaped before it is shown, and the exported case report contains no scripts and loads no external resources. A test feeds the app files full of script tags.
- The service worker only handles requests for the app's own files, never your documents.
- The local launcher (`server.py`) listens on 127.0.0.1 only.
- Redaction re-opens its own output and refuses to give you the file if the redacted text is still findable.

## Known boundaries
This is a working prototype, not validated forensic software. The signature check does not verify that a certificate is trusted, revoked or who the signer really is. See `docs/LIMITATIONS.md` for the full list.

## Supported versions
Only the latest release receives fixes.
