# Pool Party Poll

Static site (GitHub Pages) with a three.js scene. People scan a QR code, enter **employee ID, full name, shift (Day/A/B/C)**, submit, and watch a cat jump into a pool and relax, with their name on a floating sign. Each entry is stored as a CSV row: `employee id, name, shift`.

## Files
- `index.html` – display page: left 1/3 = banner picture (`assets/qr-banner.jpg`, contains the QR), right 2/3 = live pool (polls the sheet every 5 s, shows up to 50 cats and shrinks them as the pool fills; `js/display.js`)
- `join.html` – the form people reach by scanning the QR (`js/main.js`): input is forced to capitals, a repeated employee ID shows a popup, and after saving it redirects to `index.html` where the person's cat jumps in
- `apps-script/Code.gs` – Google Sheet backend that stores the rows (GitHub Pages can't write files)
- `config.js` – put your Apps Script URL in `endpoint`

## Setup
1. **Storage**: create a Google Sheet → Extensions → Apps Script → paste `apps-script/Code.gs` → Deploy → New deployment → Web app (Execute as *Me*, access *Anyone*). Copy the `/exec` URL into `config.js` (`endpoint`).
   The sheet's columns are ID, name, shift. Download as CSV with File → Download → CSV, or open the `/exec?format=csv` URL in a browser. The script also refuses duplicate employee IDs, so re-paste `Code.gs` and deploy a new version after updating it.
2. **Host**: push this folder to a GitHub repo → Settings → Pages → deploy from `main` / root.
3. **Display**: open `https://<user>.github.io/<repo>/` on a big screen. The QR in the banner picture must point to `join.html` (same site URL + `join.html`).

## Local test
`python -m http.server 8000`, open http://localhost:8000. With an empty `endpoint`, entries are saved to the browser's localStorage only.

## Notes
- Anyone with the form URL can submit; the Apps Script neutralises leading `= + - @` to prevent spreadsheet formula injection.
- three.js loads from the jsDelivr CDN, so clients need internet access.
