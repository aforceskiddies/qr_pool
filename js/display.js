import { createPoolScene } from "./scene.js";

const cfg = window.POOL_CONFIG;
const COLS = 4, ROWS = 3, MAX = COLS * ROWS;

const q = qrcode(0, "M");
q.addData(new URL("join.html", location.href).href); q.make();
document.getElementById("qr").innerHTML = q.createSvgTag({ cellSize: 6, margin: 0, scalable: true });

const pool = createPoolScene(document.getElementById("c"));
const slots = new Array(MAX).fill(null);
let seen = 0, first = true;

function parseCsv(t) { // rows of "a","b","c"
  return t.split(/\r?\n/).filter(Boolean).map((l) => [...l.matchAll(/"((?:[^"]|"")*)"|([^,]+)/g)].map((m) => (m[1] ?? m[2]).replace(/""/g, '"')));
}

function put(row, n, jump) {
  const [, name = "?", shift = ""] = row;
  const s = n % MAX;
  if (slots[s]) pool.removeCat(slots[s]);
  const x = -3.6 + (s % COLS) * 2.4, z = -1.7 + Math.floor(s / COLS) * 1.7;
  slots[s] = pool.addCat(name, shift, { x, z, jump });
}

async function poll() {
  try {
    const rows = cfg.endpoint
      ? parseCsv(await (await fetch(cfg.endpoint)).text())
      : JSON.parse(localStorage.getItem("pool") || "[]").map((r) => [r.id, r.name, r.shift]);
    const start = first ? Math.max(0, rows.length - MAX) : seen;
    for (let i = start; i < rows.length; i++) put(rows[i], i, !first);
    seen = rows.length; first = false;
    document.getElementById("count").textContent = `${rows.length} in the pool`;
  } catch (e) { console.warn("poll failed", e); }
}
poll(); setInterval(poll, 5000);
