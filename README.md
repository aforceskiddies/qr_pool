# Pool Party Poll

Static site (GitHub Pages) with a three.js scene. People scan a QR code, enter **employee ID, full name, shift (Day/A/B/C)**, submit, and watch a cat jump into a pool and relax, with their name on a floating sign. Each entry is stored as a CSV row: `employee id, name, shift`.

## Files
- `index.html` – form + 3D scene (`js/main.js`, `js/scene.js`)
- `qr.html` – shows the QR code to display/print (open it on the hosted site)
- `apps-script/Code.gs` – Google Sheet backend that stores the rows (GitHub Pages can't write files)
- `config.js` – put your Apps Script URL in `endpoint`

## Setup
1. **Storage**: create a Google Sheet → Extensions → Apps Script → paste `apps-script/Code.gs` → Deploy → New deployment → Web app (Execute as *Me*, access *Anyone*). Copy the `/exec` URL into `config.js` (`endpoint`).
   The sheet's columns are ID, name, shift. Download as CSV with File → Download → CSV, or open the `/exec` URL in a browser (GET returns the CSV).
2. **Host**: push this folder to a GitHub repo → Settings → Pages → deploy from `main` / root.
3. **QR**: open `https://<user>.github.io/<repo>/qr.html` and display it.

## Local test
`python -m http.server 8000`, open http://localhost:8000. With an empty `endpoint`, entries are saved to the browser's localStorage only.

## Notes
- Anyone with the form URL can submit; the Apps Script neutralises leading `= + - @` to prevent spreadsheet formula injection.
- three.js loads from the jsDelivr CDN, so clients need internet access.
