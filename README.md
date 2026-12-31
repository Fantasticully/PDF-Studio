# PDF Studio — Online PDF Viewer & Editor

A fast, privacy-friendly, client-side **Online PDF Viewer & Editor** built with pure HTML, CSS, and JavaScript—no desktop app or backend server required.

**Live Demo (GitHub Pages):** https://fantasticully.github.io/PDF-Studio/

Also available as a single-file portable version in [`pdf-studio-standalone.html`](pdf-studio-standalone.html).

---

## Features

### Viewing & Navigation
- **Instant Browser Preview**: Drag & drop a PDF anywhere, choose a local file, load from a URL, or pass `?url=https://...` in the query string.
- **Comfortable Defaults**: Opens at **150%** zoom with the **Pages** thumbnail sidebar visible automatically.
- **View Modes & Controls**: Continuous scroll (with lazy rendering), single-page view, zoom presets (50%–300%, Fit Width, Fit Page, `Ctrl/Cmd + Scroll`), 90° rotation, fullscreen, dark/light theme, print, and password-protected PDF support.
- **Native Text Selection & Context Menu**: Drag-select PDF text with your cursor, right-click for **Copy**, **Paste**, **Highlight Selection**, and **Search in Document**, plus cross-platform `⌘C`/`⌘V` (macOS) and `Ctrl+C`/`Ctrl+V` (Windows/Linux).
- **Live In-Document Search**: Dynamically highlights every match as you type and scrolls directly to the exact position of the active word.

### Editing & Page Management
- **Undo / Redo** (`Ctrl/Cmd+Z`, `Ctrl/Cmd+Y`): Tracks annotations, comments, watermarks, page rotations, page deletions, and page reordering.
- **Markup Tools**: Select (move/resize/copy/delete), Text Box (custom fonts, size, bold/italic, color, fill), Comment Notes, Highlight, Black Out / Redact, Freehand Draw, Erase, Signature (draw, type, upload, and saved signatures), Image insert, Arrow, Tick (`✓`), Cross (`✕`), and Shapes (Rectangle, Square, Circle/Ellipse, Triangle, Line).
- **Page Organization**: Drag & drop thumbnails in the **Pages** sidebar to reorder pages, or delete unwanted pages.
- **Real PDF Export**: Clicking **Download** embeds all edits, watermarks, and page changes into a downloadable PDF via `pdf-lib`.

### Additional Functions
Accessible from the grid icon (`⊞`) on the right side of the editor toolbar:
- **Add Password to PDF** (encrypted PDF export via `jsPDF`)
- **Add / Remove Watermark** (center or tiled across all pages)
- **Snap Current Page** (high-resolution PNG)
- **Capture Specific Area** (interactive crop with Copy Image & Download PNG)
- **Cut Page into Sections** (lossless vector split horizontally, vertically, or as a grid)
- **Merge Multiple PDFs** (reorder files, preview in viewer, or download)
- **Zip PDF** (compress current/edited PDF into `.zip` via `JSZip`)
- **OCR to Text** (in-browser OCR via `Tesseract.js` exporting `.txt`, `.md`, `.doc`, or `.json`)
- **Translate PDF** (extracts text and translates via the free MyMemory API with `.txt`/`.doc` download)

---

## Quick Start

### Option 1: Use Online (GitHub Pages)
Visit the live web app directly—no download needed:
https://fantasticully.github.io/PDF-Studio/

### Option 2: Download Standalone Single File
Download [`pdf-studio-standalone.html`](https://raw.githubusercontent.com/fantasticully/PDF-Studio/main/pdf-studio-standalone.html) (right-click → **Save Link As…**) and double-click it to open directly in any modern browser—no installation or local server required.

> **Note for Standalone (`file://`) use:**
> - All viewing, editing, signing, redacting, page reordering/deleting, watermarking, merging, cutting, zipping, and password encryption work the same way.
> - An internet connection is still needed to load the CDN libraries (`PDF.js`, `pdf-lib`, `jsPDF`, `JSZip`, `Tesseract.js`) and for **Translate PDF**.
> - Because browsers treat `file://` as a non-secure context, one-click clipboard buttons may be restricted—use `⌘C`/`⌘V` (Mac) or `Ctrl+C`/`Ctrl+V` (Windows/Linux) and **Download PNG** instead.

### Option 3: Run Locally via Web Server
```bash
python3 -m http.server 8000
```
Open `http://localhost:8000` in your browser.

After editing `index.html`, `styles.css`, or `app.js`, keep the standalone file in sync with:
```bash
python3 scripts/build-standalone.py
```

---

## Deploying to GitHub Pages (GitHub Actions)

This repository includes a preconfigured workflow at [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml).

1. Push this project to a GitHub repository with default branch `main`:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Online PDF Viewer & Editor"
   git branch -M main
   git remote add origin https://github.com/fantasticully/PDF-Studio.git
   git push -u origin main
   ```
2. On GitHub, go to **Settings → Pages**.
3. Under **Build and deployment → Source**, select **GitHub Actions**.
4. Every push to `main` (or manual run from the **Actions** tab) will automatically validate the project and publish it to https://fantasticully.github.io/PDF-Studio/.

---

## Project Structure

```text
.
├── .github/
│   ├── ISSUE_TEMPLATE/
│   │   ├── bug_report.md
│   │   └── feature_request.md
│   └── workflows/
│       └── deploy-pages.yml      # GitHub Actions workflow for GitHub Pages
├── scripts/
│   └── build-standalone.py       # Validates DOM IDs & builds standalone HTML
├── index.html                    # Main application entry point
├── styles.css                    # Responsive dark/light theme & editor styles
├── app.js                        # PDF viewer, annotation & export engine
├── pdf-studio-standalone.html    # Self-contained single-file version
├── .nojekyll                     # Disables Jekyll processing on GitHub Pages
├── .gitignore
├── LICENSE                       # GNU General Public License v3.0
└── README.md
```

---

## Privacy & Third-Party Libraries
- All PDF rendering, editing, watermarking, merging, cutting, zipping, password encryption, and OCR run **locally in your browser**.
- External CDN libraries loaded: [PDF.js](https://mozilla.github.io/pdf.js/), [pdf-lib](https://pdf-lib.js.org/), [jsPDF](https://github.com/parallax/jsPDF), [JSZip](https://stuk.github.io/jszip/), and [Tesseract.js](https://tesseract.projectnaptha.com/).
- **Translate PDF** sends extracted page text over HTTPS to the public [MyMemory Translation API](https://mymemory.translated.net/).

## License
[GNU General Public License v3.0 (GPL-3.0)](LICENSE)
