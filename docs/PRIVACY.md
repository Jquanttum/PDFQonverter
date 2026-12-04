# Privacy

**Your documents never leave your device.** There is no server component, no account, no analytics, no tracking and no advertising. The app makes no network requests with document data.

## What is stored where
- **Documents you open:** held in the browser tab's memory while you work. Nothing is saved unless you download a result. Closing the tab clears it.
- **Your drawn signature:** kept only in your browser (local storage) so you can reuse it. Clear the site's data to remove it.
- **The session log** (used by the case report): lives only in the open tab. Export the report before closing it.
- **Offline copy of the app:** if you install it or visit online, a service worker (`sw.js`) saves the app's *own files* on the device so it opens with no internet. It never stores documents.

## Network use
- Loading the app the first time (the host, such as Vercel, sees an ordinary page request and its own server logs).
- **Translation:** the browser's on-device translator may download a language pack the first time you use a language pair. That download is done by Chrome, not by this app, and the text you translate is processed on the device by that feature. Check Chrome's own documentation for details of the feature.
- The local launcher (`server.py`) listens on 127.0.0.1 only.

## Photos
Images to PDF removes EXIF, XMP, IPTC and comments (including GPS location) by default. If you turn removal off, the app warns you that location data will be inside the PDF.

## Reports and screenshots you share
Case reports contain file names, hashes, metadata and findings from the files you examined. Check a report before you share it.
