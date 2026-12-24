// Bound to a Google Sheet: Extensions > Apps Script. Deploy > Web app > Execute as: Me, Access: Anyone.
// Columns: A = employee id, B = full name, C = shift type (no header row).
function doPost(e) {
  const d = JSON.parse(e.postData.contents);
  const clean = (v) => String(v || "").replace(/^[=+\-@]/, "'$&").slice(0, 80); // block formula injection
  SpreadsheetApp.getActiveSheet().appendRow([clean(d.id), clean(d.name), clean(d.shift)]);
  return ContentService.createTextOutput("ok");
}

// GET returns the list as CSV, or as JSONP when ?callback=fn is given (used by index.html, avoids CORS).
function doGet(e) {
  const rows = SpreadsheetApp.getActiveSheet().getDataRange().getValues();
  const cb = e && e.parameter && e.parameter.callback;
  if (cb && /^[A-Za-z_][\w]*$/.test(cb)) {
    return ContentService.createTextOutput(cb + "(" + JSON.stringify(rows) + ")").setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  const csv = rows.map((r) => r.map((c) => '"' + String(c).replace(/"/g, '""') + '"').join(",")).join("\n");
  return ContentService.createTextOutput(csv).setMimeType(ContentService.MimeType.CSV);
}
