# Running and hosting it

The app is a folder of static files. There is no build step and no server code.

## Option 1: use the hosted copy
https://pdfqonverter.vercel.app. Install it from the browser if you want it to work offline (see the User guide).

## Option 2: run from the folder (no internet needed)
1. Install Python 3.
2. Windows: double-click `start.bat`. Others: `python server.py`.
3. Open http://127.0.0.1:8765 (it opens by itself).
The launcher listens on 127.0.0.1 only. It exists because browsers will not start pdf.js's worker from `file://`.

## Option 3: host it yourself
- **Vercel:** Add New, Project, choose the repository, Framework "Other", no build command, no output directory, Deploy. `vercel.json` adds safe headers and stops `sw.js` being cached.
- **GitHub Pages:** repository Settings, Pages, "Deploy from a branch", branch `main`, folder `/ (root)`. The address is `https://<user>.github.io/<repo>/`. All paths in the app are relative, so the sub-folder is fine.
- **Any static host** (Netlify, Cloudflare Pages, nginx): serve the folder as it is over HTTPS. HTTPS is required for installing as an app and for the translator.

## Installing as an app
Served over HTTPS (or from localhost) the app offers **Install app**. The service worker saves the app's own files; a new release arrives the next time it is opened with a connection. When you add or rename a file the page loads, list it in `sw.js` and bump `VERSION`.

## Android package (.apk)
The project meets the requirements of tools such as PWABuilder (HTTPS, manifest, service worker, icons), so the hosted address can be packaged for Android there. That step is outside this repository and has not been tried.

## Releasing
1. Update `CHANGELOG.md`, the version in `package.json`, `sw.js` (`VERSION`), `CITATION.cff` and the version in `app.js`.
2. `npm test`, then the browser tests if the interface changed.
3. Push to `main`. Create a tag `vX.Y.Z` and a GitHub release (tick pre-release while it is a prototype), pasting the changelog entry.
