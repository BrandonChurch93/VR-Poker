// parts3.mjs TIER FRAME OUTDIR   (a read, B5780 (2): changes made on the page alone; no bar is called MET on it)
// What holds the film tier's rim under the rough tier's on one picture: the frame as it stands, then one of the film cuff's own parts off at a
// time, then all of them, then all put back.
//   sheen   the cuff's material: sheen 0
//   shine   the cuff's material: specularIntensity 0
//   tops    every light that casts a shadow, but the lamp: castShadow off
//   lampmap the lamp's shadow map at half its side
//   texels  the cuff's colour picture and bend picture at half their side (as many texels across the hem as the rough tier has)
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
    const cuffs = []; const lamps = []; top.traverse((o) => { if (o.isMesh && (tier === "film" ? /^(left|right)_denim_cuff$/ : /^(left|right)_hand$/).test(o.name)) cuffs.push(o); if (o.isLight && (o.castShadow || o.userData.__was)) lamps.push(o); });
    const half = async (im) => createImageBitmap(im, { resizeWidth: im.width / 2, resizeHeight: im.height / 2, resizeQuality: "high", premultiplyAlpha: "none", colorSpaceConversion: "none" });
    for (const l of lamps) { const was = (l.userData.__was ??= { cast: l.castShadow, side: l.shadow.mapSize.x }); const lamp = /lamp/.test(l.name) && !/bounce/.test(l.name);
      l.castShadow = want.tops && !lamp ? false : was.cast;
      const side = want.lampmap && lamp ? was.side / 2 : was.side; if (l.shadow.mapSize.x !== side) { l.shadow.mapSize.set(side, side); if (l.shadow.map) { l.shadow.map.dispose(); l.shadow.map = null; } }
      said.lights.push(l.name + " " + l.type + " cast " + l.castShadow + " map " + l.shadow.mapSize.x); }
    const mats = new Set();
    for (const o of cuffs) { const m = o.material; if (mats.has(m)) continue; mats.add(m);
      const was = (m.userData.__was ??= { sheen: m.sheen, spec: m.specularIntensity, image: m.map.image, bend: m.normalMap ? m.normalMap.image : null });
      const sheen = want.sheen ? 0 : was.sheen; if (m.sheen !== sheen) { m.sheen = sheen; m.needsUpdate = true; }
      if (m.specularIntensity !== undefined) m.specularIntensity = want.shine ? 0 : was.spec;
      const image = want.texels ? (m.userData.__half ??= await half(was.image)) : was.image; if (m.map.image !== image) { m.map.image = image; m.map.needsUpdate = true; }
      if (m.normalMap) { const bend = want.texels ? (m.userData.__halfBend ??= await half(was.bend)) : was.bend; if (m.normalMap.image !== bend) { m.normalMap.image = bend; m.normalMap.needsUpdate = true; } }
      said[o.name] = { type: m.type, sheen: m.sheen, spec: m.specularIntensity, ior: m.ior, rough: m.roughness, pic: m.map.image.width + "x" + m.map.image.height + " " + m.map.image.constructor.name, bend: m.normalMap ? m.normalMap.image.width + "x" + m.normalMap.image.height : null, mips: m.map.generateMipmaps, aniso: m.map.anisotropy }; }
    return said; }, { want, tier })));
  await set({}); await still("as_it_stands");
  const runs = [["sheen", { sheen: 1 }], ["shine", { shine: 1 }], ["tops", { tops: 1 }], ["lampmap", { lampmap: 1 }], ["texels", { texels: 1 }], ["all", { sheen: 1, shine: 1, tops: 1, lampmap: 1, texels: 1 }]];
  for (const [name, want] of runs) { await set(want); await still(name); }
  await set({}); await still("after_all_back");
} catch (e) { console.error(String(e && e.stack ? e.stack : e).slice(0, 900)); code = 1; } finally { await close(); }
process.exit(code);
