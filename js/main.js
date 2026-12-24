import { createPoolScene } from "./scene.js";

const cfg = window.POOL_CONFIG;
const $ = (s) => document.querySelector(s);
const form = $("#form"), err = $("#err");
cfg.shifts.forEach((s) => form.shift.add(new Option(s === "Day" ? "Day" : `Shift ${s}`, s)));
form.shift.selectedIndex = -1;

async function save(rec) {
  if (!cfg.endpoint) { // local test mode
    const l = JSON.parse(localStorage.getItem("pool") || "[]");
    l.push(rec); localStorage.setItem("pool", JSON.stringify(l));
    return;
  }
  // text/plain avoids a CORS preflight, which Apps Script doesn't answer
  await fetch(cfg.endpoint, { method: "POST", headers: { "Content-Type": "text/plain" }, body: JSON.stringify(rec), mode: "no-cors" });
}

let pool;
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const rec = { id: form.id.value.trim(), name: form.name.value.trim(), shift: form.shift.value };
  if (!rec.id || !rec.name || !rec.shift) return;
  const btn = form.querySelector("button"); btn.disabled = true; err.textContent = "";
  try { await save(rec); } catch { err.textContent = "Could not save. Try again."; btn.disabled = false; return; }
  $("#formView").hidden = true; $("#sceneView").hidden = false;
  pool ??= createPoolScene($("#c"));
  pool.addCat(rec.name, rec.shift);
  form.reset(); btn.disabled = false;
});

$("#again").addEventListener("click", () => { $("#sceneView").hidden = true; $("#formView").hidden = false; });
