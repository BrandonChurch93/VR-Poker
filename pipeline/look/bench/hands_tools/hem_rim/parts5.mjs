// parts5.mjs TIER FRAME OUTDIR   (a read, B5780 (2): changes made on the page alone; no bar is called MET on it)
// Where the tiers' gap in the rim over the cuff lies, in the rim or in the cuff's own body: the frame as it stands, then
//   sheen      the cuff's material: sheen 0 (film alone has one)
//   tops       the three men's top lights: intensity held at 0 on the page (the page writes it again in each draw: a first run with it set once
//              gave 0 px; so the light's own number is made to read 0 and take no write, and is given back after); the lights are printed after each draw
//   sheen_tops both
// then all put back. Every light of the page is printed with its intensity before each still.
import { writeFileSync, mkdirSync } from "node:fs";
import { resolve, join } from "node:path";
import { formatOf, openPage, pngOf } from "/home/user/workspace/VR-Poker/tools/lib/page.mjs";
import { config } from "/home/user/workspace/VR-Poker/tools/lib/paths.mjs";
const [tier, frame, out] = process.argv.slice(2); const outDir = resolve(out); mkdirSync(outDir, { recursive: true });
const format = formatOf("2720x1530", config());
const { page, close } = await openPage({ width: format.width, height: format.height, tier, seed: 1987, query: { preset: "hand.whole" } });
let code = 0;
try {
  await page.evaluate(async () => { const t = await window.vrPoker.makeTake({ preset: "hand.whole", seed: 1987, ticks: 1700 }); await window.vrPoker.loadTake(t.text); });
  const still = async (name) => { writeFileSync(join(outDir, name + ".png"), pngOf(await page.evaluate((f) => window.vrPoker.still("eyes", f), Number(frame)))); console.log("drawn: " + name + " " + new Date().toISOString().slice(11, 19)); };
  const set = async (want) => console.log("   " + JSON.stringify(await page.evaluate(async ({ want, tier }) => {
    const lights = window.vrPokerWorld.lights; let top = lights.group; while (top.parent) top = top.parent; const said = { lights: [] };
    const cuffs = []; const all = []; top.traverse((o) => { if (o.isMesh && (tier === "film" ? /^(left|right)_denim_cuff$/ : /^(left|right)_hand$/).test(o.name)) cuffs.push(o); if (o.isLight) all.push(o); });
    for (const l of all) { const isTop = /man-top/.test(l.name); if (isTop && l.userData.__was === undefined) l.userData.__was = l.intensity;
      if (isTop) { if (want.tops) { l.userData.__held = true; Object.defineProperty(l, "intensity", { get: () => 0, set: () => {}, configurable: true, enumerable: true }); }
        else if (l.userData.__held) { l.userData.__held = false; Object.defineProperty(l, "intensity", { value: l.userData.__was, writable: true, configurable: true, enumerable: true }); } }
      said.lights.push(l.name + " " + l.type + " " + (l.visible ? "" : "hidden ") + l.intensity.toFixed(3) + (l.castShadow ? " casts" : "")); }
    const mats = new Set();
    for (const o of cuffs) { const m = o.material; if (mats.has(m)) continue; mats.add(m);
      const was = (m.userData.__was ??= { sheen: m.sheen });
      const sheen = want.sheen ? 0 : was.sheen; if (m.sheen !== undefined && m.sheen !== sheen) { m.sheen = sheen; m.needsUpdate = true; }
      said[o.name] = { type: m.type, sheen: m.sheen }; }
    return said; }, { want, tier })));
  const after = async () => console.log("   after the draw: " + JSON.stringify(await page.evaluate(() => { const lights = window.vrPokerWorld.lights; let top = lights.group; while (top.parent) top = top.parent; const out = []; top.traverse((o) => { if (o.isLight) out.push(o.name + " " + (o.visible ? "" : "hidden ") + o.intensity.toFixed(3) + (o.castShadow ? " casts" : "")); }); return out; })));
  await set({}); await still("as_it_stands"); await after();
  const runs = [["sheen", { sheen: 1 }], ["tops", { tops: 1 }], ["sheen_tops", { sheen: 1, tops: 1 }]];
  for (const [name, want] of runs) { if (tier !== "film" && want.sheen) continue; await set(want); await still(name); await after(); }
  await set({}); await still("after_all_back"); await after();
} catch (e) { console.error(String(e && e.stack ? e.stack : e).slice(0, 900)); code = 1; } finally { await close(); }
process.exit(code);
