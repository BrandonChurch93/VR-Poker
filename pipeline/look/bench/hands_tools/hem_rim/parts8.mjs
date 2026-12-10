// parts8.mjs TIER FRAME OUTDIR K [K ...]   (a read, B5780 (2): changes made on the page alone; no bar is called MET on it)
// The cuff's colour picture as the page draws it, with no light on it: the cuff's material is made to give out its own colour picture and take none
// (colour black, the colour picture laid as the emissive picture at strength K, sheen 0, shine 0, bend 0, the shade picture 0), so the still holds
// the picture through the page's own reading of it (its filter, its smaller copies, its place on the mesh) and the page's curve, and nothing of the
// lamps. One still for each K; then all put back. The state is printed before and after each draw.
import { writeFileSync, mkdirSync } from "node:fs";
import { resolve, join } from "node:path";
import { formatOf, openPage, pngOf } from "/home/user/workspace/VR-Poker/tools/lib/page.mjs";
import { config } from "/home/user/workspace/VR-Poker/tools/lib/paths.mjs";
const [tier, frame, out, ...ks] = process.argv.slice(2); const outDir = resolve(out); mkdirSync(outDir, { recursive: true });
const format = formatOf("2720x1530", config());
const { page, close } = await openPage({ width: format.width, height: format.height, tier, seed: 1987, query: { preset: "hand.whole" } });
let code = 0;
try {
  await page.evaluate(async () => { const t = await window.vrPoker.makeTake({ preset: "hand.whole", seed: 1987, ticks: 1700 }); await window.vrPoker.loadTake(t.text); });
  const still = async (name) => { writeFileSync(join(outDir, name + ".png"), pngOf(await page.evaluate((f) => window.vrPoker.still("eyes", f), Number(frame)))); console.log("drawn: " + name + " " + new Date().toISOString().slice(11, 19)); };
  const set = async (k, tag) => console.log("   " + tag + " " + JSON.stringify(await page.evaluate(async ({ k, tier }) => {
    const lights = window.vrPokerWorld.lights; let top = lights.group; while (top.parent) top = top.parent; const said = {};
    const cuffs = []; top.traverse((o) => { if (o.isMesh && (tier === "film" ? /^(left|right)_denim_cuff$/ : /^(left|right)_hand$/).test(o.name)) cuffs.push(o); });
    const mats = new Set();
    for (const o of cuffs) { const m = o.material; if (!mats.has(m)) { mats.add(m);
      const w = (m.userData.__was8 ??= { color: m.color.getHex(), em: m.emissive.getHex(), emMap: m.emissiveMap, emI: m.emissiveIntensity, sheen: m.sheen, spec: m.specularIntensity, nx: m.normalScale.x, ny: m.normalScale.y, ao: m.aoMapIntensity });
      if (k !== null) {
        if (k > 0) { m.color.setHex(0x000000); m.emissive.setHex(0xffffff); m.emissiveMap = m.map; m.emissiveIntensity = k; m.sheen = 0; m.specularIntensity = 0; m.normalScale.set(0, 0); m.aoMapIntensity = 0; }
        else { m.color.setHex(w.color); m.emissive.setHex(w.em); m.emissiveMap = w.emMap; m.emissiveIntensity = w.emI; m.sheen = w.sheen; m.specularIntensity = w.spec; m.normalScale.set(w.nx, w.ny); m.aoMapIntensity = w.ao; }
        m.needsUpdate = true; } }
      said[o.name] = { mat: m.name, color: "#" + m.color.getHexString(), emissive: "#" + m.emissive.getHexString(), emissivePicIsColourPic: m.emissiveMap === m.map, emissiveIntensity: m.emissiveIntensity, sheen: m.sheen, shine: m.specularIntensity, bend: m.normalScale.x, ao: m.aoMapIntensity, mapFilter: [m.map.minFilter, m.map.magFilter, m.map.anisotropy, m.map.generateMipmaps, m.map.colorSpace, m.map.image && (m.map.image.width + "x" + m.map.image.height)] }; }
    return said; }, { k, tier })));
  await set(0, "set"); await still("as_it_stands"); await set(null, "after the draw");
  for (const k of ks) { await set(Number(k), "set"); await still("unlit_" + k.replace(".", "p")); await set(null, "after the draw"); }
  await set(0, "set"); await still("after_all_back"); await set(null, "after the draw");
} catch (e) { console.error(String(e && e.stack ? e.stack : e).slice(0, 900)); code = 1; } finally { await close(); }
process.exit(code);
