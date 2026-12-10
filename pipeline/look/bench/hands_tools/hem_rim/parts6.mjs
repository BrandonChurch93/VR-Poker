// parts6.mjs TIER FRAME OUTDIR   (a read, B5780 (2): changes made on the page alone; no bar is called MET on it)
// The parts of the cuff's material not yet read for the tiers' gap in the rim over the cuff: the frame as it stands, then one part off at a time,
//   ao        aoMapIntensity 0 (the shade picture: rough 320x192, film 1024x1024)
//   bend      normalScale 0, 0 (the bend picture drawn flat)
//   roughmap  roughnessMap off, roughness 1 flat
//   metal     metalness 0 and its picture off (rough holds metalness 1 with a picture; film holds 0)
//   env       envMapIntensity 0 (the room's own light on the cloth, if the scene holds one: printed)
// then all put back. The material's state is printed before and after each draw (a switch the page writes over would show there).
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
    const lights = window.vrPokerWorld.lights; let top = lights.group; while (top.parent) top = top.parent; const said = { env: top.environment ? "scene holds an environment" : "no scene environment" };
    const cuffs = []; top.traverse((o) => { if (o.isMesh && (tier === "film" ? /^(left|right)_denim_cuff$/ : /^(left|right)_hand$/).test(o.name)) cuffs.push(o); });
    const mats = new Set();
    for (const o of cuffs) { const m = o.material; if (mats.has(m)) continue; mats.add(m);
      const was = (m.userData.__was6 ??= { ao: m.aoMapIntensity, nx: m.normalScale.x, ny: m.normalScale.y, rm: m.roughnessMap, r: m.roughness, mm: m.metalnessMap, me: m.metalness, env: m.envMapIntensity });
      if (want !== null) {
        m.aoMapIntensity = want.ao ? 0 : was.ao; m.normalScale.set(want.bend ? 0 : was.nx, want.bend ? 0 : was.ny);
        m.roughnessMap = want.roughmap ? null : was.rm; m.roughness = want.roughmap ? 1 : was.r;
        m.metalnessMap = want.metal ? null : was.mm; m.metalness = want.metal ? 0 : was.me; m.envMapIntensity = want.env ? 0 : was.env; m.needsUpdate = true; }
      said[o.name] = { mat: m.name, ao: m.aoMapIntensity, bend: [m.normalScale.x, m.normalScale.y].map((v) => +v.toFixed(3)), roughmap: !!m.roughnessMap, rough: m.roughness, metalmap: !!m.metalnessMap, metal: m.metalness, env: m.envMapIntensity, envMap: !!m.envMap }; }
    return said; }, { want, tier })));
  const runs = [["as_it_stands", {}], ["ao", { ao: 1 }], ["bend", { bend: 1 }], ["roughmap", { roughmap: 1 }], ["metal", { metal: 1 }], ["env", { env: 1 }], ["after_all_back", {}]];
  for (const [name, want] of runs) { await set(want, "set"); await still(name); await set(null, "after the draw"); }
} catch (e) { console.error(String(e && e.stack ? e.stack : e).slice(0, 900)); code = 1; } finally { await close(); }
process.exit(code);
