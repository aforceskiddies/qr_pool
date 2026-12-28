// Bound to a Google Sheet: Extensions > Apps Script. Deploy > Web app > Execute as: Me, Access: Anyone.
// Columns: A = employee id, B = full name, C = shift type (no header row).
// Paste your Google Sheet ID here (the long part of its URL: /spreadsheets/d/<ID>/edit).
// Leave empty only if this script was created from the sheet via Extensions > Apps Script.
const SHEET_ID = "16KXw3UbzZXrBeWzR7LG7HhzGysYt1Ik_I5_B0AwigYg";
const sheet = () => (SHEET_ID ? SpreadsheetApp.openById(SHEET_ID) : SpreadsheetApp.getActive()).getSheets()[0];

const json = (o) => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);

// Saves one row unless that employee id (case-insensitive) is already in column A.
function doPost(e) {
  const d = JSON.parse(e.postData.contents);
  const clean = (v) => String(v || "").trim().toUpperCase().replace(/^[=+\-@]/, "'$&").slice(0, 80); // caps + block formula injection
  const id = String(d.id || "").trim().toUpperCase();
  const lock = LockService.getScriptLock();
  lock.waitLock(10000); // two people submitting at once must not both pass the check
  try {
    const sh = sheet();
    if (sh.getDataRange().getValues().some((r) => String(r[0]).trim().toUpperCase() === id)) return json({ ok: false, duplicate: true });
    sh.appendRow([clean(d.id), clean(d.name), clean(d.shift)]);
  } finally {
    lock.releaseLock();
  }
  return json({ ok: true });
}

// GET returns the rows as JSON; ?callback=fn gives JSONP, ?format=csv gives CSV.
function doGet(e) {
  const rows = sheet().getDataRange().getValues();
  const p = (e && e.parameter) || {};
  if (p.callback && /^[A-Za-z_]\w*$/.test(p.callback)) {
    return ContentService.createTextOutput(p.callback + "(" + JSON.stringify(rows) + ")").setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  if (p.format === "csv") {
    const csv = rows.map((r) => r.map((c) => '"' + String(c).replace(/"/g, '""') + '"').join(",")).join("\n");
    return ContentService.createTextOutput(csv).setMimeType(ContentService.MimeType.CSV);
  }
  return json(rows);
}
