import { chromium } from "playwright";
const b = await chromium.launch({ channel: "msedge", args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader"] });
for (const [n, vp] of [["desktop", { width: 1200, height: 800 }], ["mobile", { width: 390, height: 780 }]]) {
  const p = await b.newPage({ viewport: vp });
  const logs = [];
  p.on("console", (m) => ["error", "warning"].includes(m.type()) && logs.push(m.text()));
  p.on("pageerror", (e) => logs.push("PAGEERR " + e.message));
  await p.goto("http://localhost:8765/index.html");
  await p.screenshot({ path: `shots/${n}-form.png` });
  await p.fill("[name=id]", "A0497826"); await p.fill("[name=name]", "Jane Doe"); await p.selectOption("[name=shift]", "B");
  await p.click("button[type=submit]");
  await p.waitForTimeout(800); await p.screenshot({ path: `shots/${n}-jump.png` });
  await p.waitForTimeout(3500); await p.screenshot({ path: `shots/${n}-relax.png` });
  console.log(n, "ls:", await p.evaluate(() => localStorage.getItem("pool")), "logs:", logs);
}
await b.close();
