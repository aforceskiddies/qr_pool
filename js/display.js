import { createPoolScene } from "./scene.js";

const cfg = window.POOL_CONFIG;
const COLS = 4, ROWS = 3, MAX = COLS * ROWS;

const q = qrcode(0, "M");
q.addData(new URL("join.html", location.href).href); q.make();
document.getElementById("qr").innerHTML = q.createSvgTag({ cellSize: 6, margin: 0, scalable: true });

const pool = createPoolScene(document.getElementById("c"));
const slots = new Array(MAX).fill(null);
let seen = 0, first = true;

function jsonp(url) { // script-tag load: no CORS; Apps Script wraps the rows in our callback
  return new Promise((resolve, reject) => {
    const cb = "pool_cb_" + Date.now(), el = document.createElement("script");
    const done = () => { delete window[cb]; el.remove(); };
    window[cb] = (d) => { done(); resolve(d); };
    el.onerror = () => { done(); reject(new Error("load failed")); };
    el.src = `${url}${url.includes("?") ? "&" : "?"}callback=${cb}&_=${Date.now()}`;
    document.head.append(el);
  });
}

function put(row, n, jump) {
  const [, name, shift = ""] = row;
  const s = n % MAX;
  if (slots[s]) pool.removeCat(slots[s]);
  const x = -3.6 + (s % COLS) * 2.4, z = -1.7 + Math.floor(s / COLS) * 1.7;
  slots[s] = pool.addCat(name, shift, { x, z, jump });
}

async function poll() {
  try {
    let rows = cfg.endpoint
      ? await jsonp(cfg.endpoint)
      : JSON.parse(localStorage.getItem("pool") || "[]").map((r) => [r.id, r.name, r.shift]);
    rows = rows.filter((r) => String(r[1] ?? "").trim()); // ignore rows with no name
    const start = first ? Math.max(0, rows.length - MAX) : seen;
    for (let i = start; i < rows.length; i++) put(rows[i], i, !first);
    seen = rows.length; first = false;
    document.getElementById("count").textContent = `${rows.length} in the pool`;
  } catch (e) {
    console.warn("poll failed", e);
    document.getElementById("count").textContent = "Can't read sheet - redeploy Apps Script (see README)";
  }
}
poll(); setInterval(poll, 5000);
