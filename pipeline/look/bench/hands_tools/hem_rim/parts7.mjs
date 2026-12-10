// parts7.mjs TIER FRAME OUTDIR   (a read, B5780 (2): changes made on the page alone; no bar is called MET on it)
// Is the tiers' gap in the cuff's body held by the material and its pictures, or by the shape and the lights? The frame as it stands, then
//   nomap   the cuff's colour picture off (white), all else as it stands
//   plain   the cuff's meshes given one plain material, the same on both tiers: the material's own kind, colour #808080, roughness 1, metalness 0,
//           no picture of any kind, no sheen (rough: the whole hand's mesh, for the cuff is part of it; film: the cuff's own mesh)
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
    for (const o of cuffs) {
      const own = (o.userData.__own7 ??= o.material); const wasMap = (own.userData.__map7 ??= { map: own.map });
      if (want !== null) {
        if (want.plain) { const C = own.constructor; o.userData.__plain7 ??= new C({ color: 0x808080, roughness: 1, metalness: 0 }); o.userData.__plain7.name = "plain7"; o.material = o.userData.__plain7; }
        else { o.material = own; own.map = want.nomap ? null : wasMap.map; own.needsUpdate = true; } }
      const m = o.material; said[o.name] = { mat: m.name, type: m.type, map: !!m.map, color: "#" + m.color.getHexString(), rough: m.roughness, metal: m.metalness, sheen: m.sheen, normalMap: !!m.normalMap, aoMap: !!m.aoMap, castShadow: o.castShadow, receiveShadow: o.receiveShadow, verts: o.geometry.attributes.position.count }; }
    return said; }, { want, tier })));
  const runs = [["as_it_stands", {}], ["nomap", { nomap: 1 }], ["plain", { plain: 1 }], ["after_all_back", {}]];
  for (const [name, want] of runs) { await set(want, "set"); await still(name); await set(null, "after the draw"); }
} catch (e) { console.error(String(e && e.stack ? e.stack : e).slice(0, 900)); code = 1; } finally { await close(); }
process.exit(code);
