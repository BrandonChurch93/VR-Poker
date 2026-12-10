// A read of hands_unit_twentyfive's, never committed: film stills with the two hand files answered from /tmp (a measuring pattern), the tree untouched.
import { writeFileSync } from "node:fs";
import { args, formatOf, openPage, pngOf } from "/home/user/workspace/VR-Poker/tools/lib/page.mjs";
import { config } from "/home/user/workspace/VR-Poker/tools/lib/paths.mjs";
const a = args(); const cfg = config();
const format = formatOf("2720x1530", cfg); const frames = a.flag("frames", "400").split(",").map(Number); const dir = a.flag("dir", "/tmp/wp/grain/shade");
const { page, close, consoleLines } = await openPage({ width: format.width, height: format.height, tier: "film", seed: 1987, query: { preset: "hand.whole" } });
let code = 0; let served = 0;
try {
  await page.context().route(/hands\/(left|right)-hand\.film\.glb/, (r) => { served++; const side = /left-hand/.test(r.request().url()) ? "left" : "right"; return r.fulfill({ path: `${dir}/${side}-hand.film.glb`, contentType: "model/gltf-binary" }); });
  await page.reload({ waitUntil: "load" });
  await page.waitForFunction(() => window.vrPoker && window.vrPoker.ready, null, { timeout: 600000 });
  await page.evaluate(() => window.vrPoker.ready);
  await page.evaluate(async (ticks) => { const t = await window.vrPoker.makeTake({ preset: "hand.whole", seed: 1987, ticks }); await window.vrPoker.loadTake(t.text); }, 3200);
  for (const f of frames) { const url = await page.evaluate((f) => window.vrPoker.still("eyes", f), f); writeFileSync(`/tmp/wp/grain/s_probe/${a.flag("name", "shade")}_film_${f}.png`, pngOf(url)); console.log(`frame ${f} written`); }
  console.log(`hand files answered from ${dir}: ${served}`);
} catch (e) { code = 1; console.error("failed: " + e.message); for (const l of consoleLines.slice(-10)) console.error("  page " + l); } finally { await close(); }
process.exit(code);
