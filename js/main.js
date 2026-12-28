import { readRows } from "./sheet.js";

const cfg = window.POOL_CONFIG;
const $ = (s) => document.querySelector(s);
const form = $("#form"), err = $("#err"), dlg = $("#dup"), btn = form.querySelector("button");
const { id: idInput, name: nameInput, shift: shiftInput } = form.elements;
const norm = (v) => String(v ?? "").trim().toUpperCase();

cfg.shifts.forEach((s) => shiftInput.add(new Option(s === "Day" ? "Day" : `Shift ${s}`, s)));
shiftInput.selectedIndex = -1;

for (const el of [idInput, nameInput]) el.addEventListener("input", () => { // force capitals, keep the caret put
  const { selectionStart: a, selectionEnd: b } = el;
  el.value = el.value.toUpperCase(); el.setSelectionRange(a, b);
});

async function exists(id) {
  if (!cfg.endpoint) return JSON.parse(localStorage.getItem("pool") || "[]").some((r) => norm(r.id) === id);
  const rows = await readRows(cfg.endpoint);
  return rows.some((r) => norm(r[0]) === id);
}

// returns {duplicate:true} if the server rejected it, else {ok:true}
async function save(rec) {
  if (!cfg.endpoint) { // local test mode
    const l = JSON.parse(localStorage.getItem("pool") || "[]");
    l.push(rec); localStorage.setItem("pool", JSON.stringify(l));
    return { ok: true };
  }
  // text/plain avoids a CORS preflight, which Apps Script doesn't answer
  const res = await fetch(cfg.endpoint, { method: "POST", headers: { "Content-Type": "text/plain" }, body: JSON.stringify(rec) });
  const text = await res.text();
  try { return JSON.parse(text); } catch { return { ok: true }; } // older script versions reply with plain "ok"
}

function showDuplicate(id) {
  $("#dupId").textContent = id;
  dlg.showModal();
  btn.disabled = false;
}
$("#dupOk").addEventListener("click", () => { dlg.close(); idInput.focus(); idInput.select(); });

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const rec = { id: norm(idInput.value), name: norm(nameInput.value), shift: shiftInput.value };
  if (!rec.id || !rec.name || !rec.shift) return;
  btn.disabled = true; err.textContent = "";
  try {
    try { if (await exists(rec.id)) return showDuplicate(rec.id); } catch { /* check failed: the script re-checks on save */ }
    const out = await save(rec);
    if (out.duplicate) return showDuplicate(rec.id);
  } catch {
    err.textContent = "Could not save. Try again."; btn.disabled = false; return;
  }
  location.href = `index.html?me=${encodeURIComponent(rec.id)}`; // main page shows the cat jumping in
});
