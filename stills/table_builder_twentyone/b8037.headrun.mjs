// B8037 (3): runs the head probe's bundle in Node and in the page's Chrome and names the first tick and part that differ.
import { readFileSync, writeFileSync } from "node:fs";
import { chromium } from "/home/user/workspace/VR-Poker/node_modules/playwright/index.mjs";
const code = readFileSync(process.argv[2], "utf8");
const PARTS = ["game", "things", "hands", "men", "room", "talk", "ui", "shop"];
const OWN = process.argv[3] ?? "";
globalThis.OWN_MATH = OWN;
const keep = { sin: Math.sin, cos: Math.cos, tan: Math.tan, acos: Math.acos, atan2: Math.atan2, atan: Math.atan, log: Math.log };
const inNode = (t, p) => { (0, eval)(code); return globalThis.headProbe(t, p); };
const browser = await chromium.launch();
const page = await browser.newPage();
await page.evaluate((o) => { window.OWN_MATH = o; }, OWN);
await page.addScriptTag({ content: code });
const inPage = (t, p) => page.evaluate(([a, b]) => window.headProbe(a, b), [t, p]);
const a = inNode(-1, ""); const b = await inPage(-1, "");
console.log("OWN MATH in both:", OWN || "none");
console.log("TICKS stepped: node", a.sums.length, "to tick", a.ticks, "; page", b.sums.length, "to tick", b.ticks);
let found = null;
for (let i = 0; i < Math.min(a.sums.length, b.sums.length) && !found; i++) for (let k = 0; k < PARTS.length; k++) if (a.sums[i][k] !== b.sums[i][k]) { found = found ?? { i, parts: [] }; found.parts.push(PARTS[k]); }
if (!found) console.log("NO DIFFERENCE in any part at any tick of the head");
else {
  console.log("FIRST DIFFERENCE at step", found.i, "parts", found.parts.join(","));
  for (const part of found.parts.slice(0, 2)) {
    const tick = found.i + 1;
    const x = inNode(tick, part).dump ?? inNode(tick - 1, part).dump; const y = (await inPage(tick, part)).dump ?? (await inPage(tick - 1, part)).dump;
    writeFileSync(`/home/user/prints/b8037/head.${part}.node.json`, x ?? ""); writeFileSync(`/home/user/prints/b8037/head.${part}.page.json`, y ?? "");
    console.log("DUMPED", part, (x ?? "").length, (y ?? "").length);
  }
}
await browser.close();
