// parts.mjs TIER OUTDIR SHADE0_DIR PLAIN0_DIR   (read (b) of ruling B5943; a read, B5780 (2): a page fed from /tmp, no bar is called MET on it)
// The page of the tree as it stands, seed 1987, the take of 1,700 ticks, frame 833 from the seat's eyes. First the frame as it stands, twice
// (the control). Then one part off at a time, on the page alone, each put back before the next:
//   shadow   the cuff's meshes take no shadow (receiveShadow off)
//   shade    the colour picture drawn with the shade under the hem left out (HANDS_HEM_SHADE_MIX=0)
//   turn     the corners of the hem's seam ring, the ring 2 mm on and the step's foot take normals with nothing along the arm (the step's
//            face stands to the lamp as the cuff's own face does)
//   sheen    the cloth's own edge term: the material's sheen set to 0 (the film tier's cuff alone has one; on rough the still is not drawn)
// and beyond the four: occl (the occlusion picture's weight 0); four (the four off at once); five (those and occl); plain (the five, and the
// colour picture with neither rim nor shade: the cuff's plain cloth to the step's foot). Last the frame with all put back. No file of the repo is written.
import { writeFileSync, readFileSync, mkdirSync } from "node:fs";
import { resolve, join } from "node:path";
import { formatOf, openPage, pngOf } from "/home/user/workspace/VR-Poker/tools/lib/page.mjs";
import { config } from "/home/user/workspace/VR-Poker/tools/lib/paths.mjs";
const [tier, out, shade0, plain0] = process.argv.slice(2); const outDir = resolve(out); mkdirSync(outDir, { recursive: true });
const format = formatOf("2720x1530", config()); const file = tier === "film" ? "denim_color.png" : "rough_sheet_colour.png";
const url = (d) => "data:image/png;base64," + readFileSync(join(d, file)).toString("base64");
const { page, close } = await openPage({ width: format.width, height: format.height, tier, seed: 1987, query: { preset: "hand.whole" } });
let code = 0;
try {
  await page.evaluate(async () => { const t = await window.vrPoker.makeTake({ preset: "hand.whole", seed: 1987, ticks: 1700 }); await window.vrPoker.loadTake(t.text); });
  const still = async (name) => { writeFileSync(join(outDir, name + ".png"), pngOf(await page.evaluate(() => window.vrPoker.still("eyes", 833)))); console.log("drawn: " + name + " " + new Date().toISOString().slice(11, 19)); };
  const set = async (want) => console.log("   " + JSON.stringify(await page.evaluate(async ({ want, tier }) => {
    const lights = window.vrPokerWorld.lights; let top = lights.group; while (top.parent) top = top.parent; const said = {};
    const cuffs = []; top.traverse((o) => { if (o.isMesh && (tier === "film" ? /^(left|right)_denim_cuff$/ : /^(left|right)_hand$/).test(o.name)) cuffs.push(o); });
    const bitmap = async (u) => createImageBitmap(await (await fetch(u)).blob(), { premultiplyAlpha: "none", colorSpaceConversion: "none" });
    const pic = want.pic ? await bitmap(want.pic) : null; const [lo, hi] = tier === "film" ? [0.8035, 0.8125] : [0.8480, 0.8545];
    for (const o of cuffs) { const m = o.material; const g = o.geometry; const was = (o.userData.__was ??= { recv: o.receiveShadow, sheen: m.sheen, ao: m.aoMapIntensity, image: m.map.image, normal: Float32Array.from(g.getAttribute("normal").array) });
      o.receiveShadow = want.shadow ? false : was.recv;
      const sheen = want.sheen ? 0 : was.sheen; if (m.sheen !== sheen) { m.sheen = sheen; m.needsUpdate = true; }
      m.aoMapIntensity = want.occl ? 0 : was.ao;
      const image = pic ?? was.image; if (m.map.image !== image) { m.map.image = image; m.map.needsUpdate = true; }
      const n = g.getAttribute("normal"); const uv = g.getAttribute("uv"); const part = g.getAttribute("_part"); n.array.set(was.normal); let k = 0;
      if (want.turn) for (let i = 0; i < n.count; i++) { const v = uv.getY(i); if (v < lo || v > hi || (part && Math.round(part.getX(i)) !== 1)) continue; const x = n.getX(i), y = n.getY(i), l = Math.hypot(x, y) || 1; n.setXYZ(i, x / l, y / l, 0); k++; }
      n.needsUpdate = true; said[o.name] = { recv: o.receiveShadow, sheen: m.sheen, ao: m.aoMapIntensity, pic: image.width + "x" + image.height + (pic ? " fed" : ""), turned: k }; }
    return said; }, { want, tier })));
  const S = url(shade0), P = url(plain0);
  await still("as_it_stands"); await still("the_same_again");
  const runs = [["shadow", { shadow: 1 }], ["shade", { pic: S }], ["turn", { turn: 1 }], ...(tier === "film" ? [["sheen", { sheen: 1 }]] : []), ["occl", { occl: 1 }],
    ["four", { shadow: 1, pic: S, turn: 1, sheen: 1 }], ["five", { shadow: 1, pic: S, turn: 1, sheen: 1, occl: 1 }], ["plain", { shadow: 1, pic: P, turn: 1, sheen: 1, occl: 1 }]];
  for (const [name, want] of runs) { await set(want); await still(name); }
  await set({}); await still("after_all_back");
} catch (e) { console.error(String(e && e.stack ? e.stack : e).slice(0, 900)); code = 1; } finally { await close(); }
process.exit(code);
