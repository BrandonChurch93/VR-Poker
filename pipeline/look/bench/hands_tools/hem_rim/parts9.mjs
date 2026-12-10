// parts9.mjs TIER FRAME OUTDIR   (a read, B5780 (2): changes made on the page alone; no bar is called MET on it)
// The lamps on the colour picture: which of the material's ways of answering light raises the lip over the body on the rough page and not on the film page.
// The frame as it stands, then
//   shine    specularIntensity 0 (read on the film page before, its body's luma not; never read on the rough page)
//   matte    the colour picture under the lamps with every other answer off: sheen 0, shine 0, bend 0, the shade picture 0 (roughness and metalness as they stand)
//   matte_m  matte, and metalness 0 with its picture off (the rough page holds metalness 1 with a picture)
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
    const mats = new Set();
    for (const o of cuffs) { const m = o.material; if (!mats.has(m)) { mats.add(m);
      const w = (m.userData.__was9 ??= { sheen: m.sheen, spec: m.specularIntensity, nx: m.normalScale.x, ny: m.normalScale.y, ao: m.aoMapIntensity, mm: m.metalnessMap, me: m.metalness });
      if (want !== null) {
        m.sheen = want.matte ? 0 : w.sheen; m.specularIntensity = (want.shine || want.matte) ? 0 : w.spec; m.normalScale.set(want.matte ? 0 : w.nx, want.matte ? 0 : w.ny); m.aoMapIntensity = want.matte ? 0 : w.ao;
        m.metalnessMap = want.nometal ? null : w.mm; m.metalness = want.nometal ? 0 : w.me; m.needsUpdate = true; } }
      said[o.name] = { mat: m.name, sheen: m.sheen, shine: m.specularIntensity, shinePic: !!m.specularIntensityMap, shineColourPic: !!m.specularColorMap, ior: m.ior, bend: m.normalScale.x, ao: m.aoMapIntensity, metal: m.metalness, metalPic: !!m.metalnessMap, rough: m.roughness }; }
    return said; }, { want, tier })));
  const runs = [["as_it_stands", {}], ["shine", { shine: 1 }], ["matte", { matte: 1 }], ["matte_m", { matte: 1, nometal: 1 }], ["after_all_back", {}]];
  for (const [name, want] of runs) { await set(want, "set"); await still(name); await set(null, "after the draw"); }
} catch (e) { console.error(String(e && e.stack ? e.stack : e).slice(0, 900)); code = 1; } finally { await close(); }
process.exit(code);
