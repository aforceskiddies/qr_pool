// Read all rows from the Apps Script web app. Phones/browsers differ in what they allow, so try several ways:
// 1) <script> tag (JSONP, no CORS)  2) plain fetch  3) retry once more. Works with old (CSV) and new (JSON) Code.gs.
const TIMEOUT = 12000;

function jsonp(url) {
  return new Promise((resolve, reject) => {
    const cb = "pool_cb_" + Date.now() + Math.floor(Math.random() * 1e6), el = document.createElement("script");
    const done = () => { clearTimeout(timer); delete window[cb]; el.remove(); };
    const timer = setTimeout(() => { done(); reject(new Error("timed out")); }, TIMEOUT);
    window[cb] = (rows) => { done(); resolve(rows); };
    el.onerror = () => { done(); reject(new Error("script blocked or not JS")); };
    el.referrerPolicy = "no-referrer";
    el.src = `${url}${url.includes("?") ? "&" : "?"}callback=${cb}&_=${Date.now()}`;
    document.head.append(el);
  });
}

function parseCsv(text) {
  const rows = []; let row = [], cell = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
    else if (c === '"') q = true;
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") { if (c === "\r" && text[i + 1] === "\n") i++; row.push(cell); rows.push(row); row = []; cell = ""; }
    else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows.filter((r) => r.some((x) => x !== ""));
}

async function viaFetch(url) {
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), TIMEOUT);
  try {
    const res = await fetch(`${url}${url.includes("?") ? "&" : "?"}_=${Date.now()}`, { credentials: "omit", redirect: "follow", signal: ctl.signal });
    if (!res.ok) throw new Error("HTTP " + res.status);
    const text = (await res.text()).trim();
    if (text.startsWith("<")) throw new Error("got a web page, not data (check the deployment access)");
    try { return JSON.parse(text); } catch { return parseCsv(text); }
  } finally { clearTimeout(t); }
}

export async function readRows(url) {
  const errs = [];
  for (const way of [jsonp, viaFetch, jsonp]) {
    try { return await way(url); } catch (e) { errs.push(`${way.name}: ${e.message}`); }
  }
  throw new Error("sheet read failed (" + errs.join("; ") + ")");
}
