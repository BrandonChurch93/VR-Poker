// parts10.mjs TIER FRAME OUTDIR   (a read, B5780 (2): changes made on the page alone; no bar is called MET on it)
// For the profile across the hem px by px: where the painted lip lies against the dark the lamps lay at the hem's foot, on each tier.
// The frame as it stands, then (each as in parts7.mjs, parts8.mjs, parts9.mjs, drawn again in one run so that the stills lie side by side):
//   unlit   the cuff's colour picture drawn with no light on it (colour black, the colour picture as the emissive picture at 0.5, sheen, shine, bend, shade picture 0)
//   matte   the colour picture under the lamps with sheen, shine, bend and the shade picture 0
//   plain   one plain material (#808080, roughness 1, metalness 0, no picture, no sheen)
// then all put back. The state is printed before and after each draw.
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
  const set = async (want, tag) => console.log("   " + tag + " " + JSON.stringify(await page.evaluate(async ({ want, tier }) => {
    const lights = window.vrPokerWorld.lights; let top = lights.group; while (top.parent) top = top.parent; const said = {};
    const cuffs = []; top.traverse((o) => { if (o.isMesh && (tier === "film" ? /^(left|right)_denim_cuff$/ : /^(left|right)_hand$/).test(o.name)) cuffs.push(o); });
    for (const o of cuffs) { const m = (o.userData.__own10 ??= o.material);
      const w = (m.userData.__was10 ??= { color: m.color.getHex(), em: m.emissive.getHex(), emMap: m.emissiveMap, emI: m.emissiveIntensity, sheen: m.sheen, spec: m.specularIntensity, nx: m.normalScale.x, ny: m.normalScale.y, ao: m.aoMapIntensity });
      if (want !== null) {
        const off = want.unlit || want.matte;
        m.color.setHex(want.unlit ? 0x000000 : w.color); m.emissive.setHex(want.unlit ? 0xffffff : w.em); m.emissiveMap = want.unlit ? m.map : w.emMap; m.emissiveIntensity = want.unlit ? 0.5 : w.emI;
        m.sheen = off ? 0 : w.sheen; m.specularIntensity = off ? 0 : w.spec; m.normalScale.set(off ? 0 : w.nx, off ? 0 : w.ny); m.aoMapIntensity = off ? 0 : w.ao; m.needsUpdate = true;
        if (want.plain) { const C = m.constructor; o.userData.__plain10 ??= new C({ color: 0x808080, roughness: 1, metalness: 0 }); o.userData.__plain10.name = "plain10"; o.material = o.userData.__plain10; } else o.material = m; }
      const n = o.material; said[o.name] = { mat: n.name, color: "#" + n.color.getHexString(), emissive: "#" + n.emissive.getHexString(), emissivePic: !!n.emissiveMap, emI: n.emissiveIntensity, map: !!n.map, sheen: n.sheen, shine: n.specularIntensity, bend: n.normalScale.x, ao: n.aoMapIntensity }; }
    return said; }, { want, tier })));
  const runs = [["as_it_stands", {}], ["unlit", { unlit: 1 }], ["matte", { matte: 1 }], ["plain", { plain: 1 }], ["after_all_back", {}]];
  for (const [name, want] of runs) { await set(want, "set"); await still(name); await set(null, "after the draw"); }
} catch (e) { console.error(String(e && e.stack ? e.stack : e).slice(0, 900)); code = 1; } finally { await close(); }
process.exit(code);
