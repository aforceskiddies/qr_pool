import { createPoolScene } from "./scene.js";

const cfg = window.POOL_CONFIG;
const MAX = 50;
// layout tiers: cats shrink and the grid grows as the pool fills
const TIERS = [
  { upTo: 12, cols: 4, dx: 2.4, dz: 2.1, scale: 1 },
  { upTo: 28, cols: 7, dx: 1.35, dz: 1.4, scale: 0.7 },
  { upTo: MAX, cols: 10, dx: 0.95, dz: 1.1, scale: 0.55 },
];
const tierFor = (n) => TIERS.find((t) => n <= t.upTo) ?? TIERS[2];
const spot = (s, t) => {
  const rows = Math.ceil(t.upTo / t.cols);
  return [(-(t.cols - 1) / 2 + (s % t.cols)) * t.dx, (-(rows - 1) / 2 + Math.floor(s / t.cols)) * t.dz];
};

const pool = createPoolScene(document.getElementById("c"));
const slots = new Array(MAX).fill(null);
let seen = 0, first = true, tier = null;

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

function put(row, n, jump, t) {
  const [, name, shift = ""] = row;
  const s = n % MAX;
  if (slots[s]) pool.removeCat(slots[s]);
  const [x, z] = spot(s, t);
  slots[s] = pool.addCat(name, shift, { x, z, jump, scale: t.scale });
}

async function poll() {
  try {
    let rows = cfg.endpoint
      ? await jsonp(cfg.endpoint)
      : JSON.parse(localStorage.getItem("pool") || "[]").map((r) => [r.id, r.name, r.shift]);
    rows = rows.filter((r) => String(r[1] ?? "").trim()); // ignore rows with no name
    const t = tierFor(Math.min(rows.length, MAX));
    if (t !== tier) { // tier changed: move everyone already in the pool to the new grid
      tier = t; pool.setCrowd(TIERS.indexOf(t) / 2);
      slots.forEach((it, s) => it && pool.place(it, ...spot(s, t), t.scale));
    }
    const start = first ? Math.max(0, rows.length - MAX) : seen;
    for (let i = start; i < rows.length; i++) put(rows[i], i, !first, t);
    seen = rows.length; first = false;
    document.getElementById("count").textContent = `${rows.length} in the pool`;
  } catch (e) {
    console.warn("poll failed", e);
    document.getElementById("count").textContent = "Can't read sheet - redeploy Apps Script (see README)";
  }
}
poll(); setInterval(poll, 5000);
