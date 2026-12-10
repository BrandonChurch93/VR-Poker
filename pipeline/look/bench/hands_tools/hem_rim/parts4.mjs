// parts4.mjs TIER FRAME OUTDIR   (a read, B5780 (2): changes made on the page alone; no bar is called MET on it)
// How the cuff's pictures are read where the cloth lies slant to the eye: the frame as it stands, then
//   aniso    the cuff's colour picture read with anisotropy 16 (the page's own is printed)
//   aniso2   the colour picture and the bend picture both with anisotropy 16
//   nomip    the colour picture and the bend picture read without their smaller copies (linear, no mipmaps)
// then all put back.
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
    const lights = window.vrPokerWorld.lights; let top = lights.group; while (top.parent) top = top.parent; const said = {};
    const cuffs = []; top.traverse((o) => { if (o.isMesh && (tier === "film" ? /^(left|right)_denim_cuff$/ : /^(left|right)_hand$/).test(o.name)) cuffs.push(o); });
    const texs = new Set(); for (const o of cuffs) { if (o.material.map) texs.add(o.material.map); if (o.material.normalMap) texs.add(o.material.normalMap); }
    const colour = new Set(cuffs.map((o) => o.material.map));
    for (const t of texs) { const was = (t.userData.__was ??= { aniso: t.anisotropy, min: t.minFilter, mips: t.generateMipmaps });
      const aniso = (want.aniso && colour.has(t)) || want.aniso2 ? 16 : was.aniso; const min = want.nomip ? 1006 : was.min; const mips = want.nomip ? false : was.mips;
      if (t.anisotropy !== aniso || t.minFilter !== min || t.generateMipmaps !== mips) { t.anisotropy = aniso; t.minFilter = min; t.generateMipmaps = mips; t.needsUpdate = true; }
      said[(colour.has(t) ? "colour " : "bend ") + t.image.width + "x" + t.image.height + " " + t.id] = { aniso: t.anisotropy, min: t.minFilter, mag: t.magFilter, mips: t.generateMipmaps }; }
    return said; }, { want, tier })));
  await set({}); await still("as_it_stands");
  const runs = [["aniso", { aniso: 1 }], ["aniso2", { aniso2: 1 }], ["nomip", { nomip: 1 }]];
  for (const [name, want] of runs) { await set(want); await still(name); }
  await set({}); await still("after_all_back");
} catch (e) { console.error(String(e && e.stack ? e.stack : e).slice(0, 900)); code = 1; } finally { await close(); }
process.exit(code);
