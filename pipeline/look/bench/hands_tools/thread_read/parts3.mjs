// parts3.mjs (parts2.mjs with "+flatK": the seam rings slid along the arm by K of flat_TIER.json, on the page alone; K 0 is the null) TIER FRAME OUTDIR name=PICTURES_DIR[+turn|+leanK][+flatK] ...   (+leanK: the three rings keep K of their normals' part along the arm; +turn is K 0)
//   (a read, B5780 (2): a page fed from /tmp; no bar is called MET on it)
// As parts.mjs: the frame as it stands; then for each name the cuff's colour picture fed from PICTURES_DIR ("-" keeps the page's own) and, with
// "+turn", the hem's three rings' normals with nothing along the arm, on the page alone; last the frame with all put back.
import { writeFileSync, readFileSync, mkdirSync } from "node:fs";
import { resolve, join } from "node:path";
import { formatOf, openPage, pngOf } from "/home/user/workspace/VR-Poker/tools/lib/page.mjs";
import { config } from "/home/user/workspace/VR-Poker/tools/lib/paths.mjs";
const [tier, frame, out, ...picks] = process.argv.slice(2); const outDir = resolve(out); mkdirSync(outDir, { recursive: true });
const format = formatOf("2720x1530", config()); const file = tier === "film" ? "denim_color.png" : "rough_sheet_colour.png";
const { page, close } = await openPage({ width: format.width, height: format.height, tier, seed: 1987, query: { preset: "hand.whole" } });
const flatOf = JSON.parse(readFileSync("/tmp/wp/thr2/flat_" + tier + ".json", "utf8"));
let code = 0;
try {
  await page.evaluate(async () => { const t = await window.vrPoker.makeTake({ preset: "hand.whole", seed: 1987, ticks: 1700 }); await window.vrPoker.loadTake(t.text); });
  const still = async (name) => { writeFileSync(join(outDir, name + ".png"), pngOf(await page.evaluate((f) => window.vrPoker.still("eyes", f), Number(frame)))); console.log("drawn: " + name + " " + new Date().toISOString().slice(11, 19)); };
  const set = async (want) => console.log("   " + JSON.stringify(await page.evaluate(async ({ want, tier }) => {
    const lights = window.vrPokerWorld.lights; let top = lights.group; while (top.parent) top = top.parent; const said = {};
    const cuffs = []; top.traverse((o) => { if (o.isMesh && (tier === "film" ? /^(left|right)_denim_cuff$/ : /^(left|right)_hand$/).test(o.name)) cuffs.push(o); });
    const pic = want.pic ? await createImageBitmap(await (await fetch(want.pic)).blob(), { premultiplyAlpha: "none", colorSpaceConversion: "none" }) : null; const [lo, hi] = tier === "film" ? [0.8035, 0.8125] : [0.8480, 0.8545];
    for (const o of cuffs) o.userData.__was ??= { image: o.material.map.image, normal: Float32Array.from(o.geometry.getAttribute("normal").array), position: Float32Array.from(o.geometry.getAttribute("position").array) }; /* all kept before any is changed: the two cuffs share one picture */
    for (const o of cuffs) { const m = o.material; const g = o.geometry; const was = o.userData.__was;
      const image = pic ?? was.image; if (m.map.image !== image) { m.map.image = image; m.map.needsUpdate = true; }
      const n = g.getAttribute("normal"); const uv = g.getAttribute("uv"); const part = g.getAttribute("_part"); n.array.set(was.normal); let k = 0;
      if (want.turn) for (let i = 0; i < n.count; i++) { const v = uv.getY(i); if (v < lo || v > hi || (part && Math.round(part.getX(i)) !== 1)) continue; const x = n.getX(i), y = n.getY(i), z = n.getZ(i) * (want.lean ?? 0), l = Math.hypot(x, y, z) || 1; n.setXYZ(i, x / l, y / l, z / l); k++; }
      n.needsUpdate = true; const pos = g.getAttribute("position"); pos.array.set(was.position); let slid = 0, off = 0, far = 0; const fl = want.flat ? want.flat[o.name] : null;
      if (fl) { if (fl.count !== pos.count) off = -1; else for (let j = 0; j < fl.idx.length; j++) { const i = fl.idx[j]; const z = pos.getComponent(i, fl.axis); off = Math.max(off, Math.abs(z - fl.z[j])); const d = fl.d[j] * (want.flatBy ?? 1); far = Math.max(far, Math.abs(d)); pos.setComponent(i, fl.axis, z - d); slid++; } }
      pos.needsUpdate = true; said[o.name] = { pic: image.width + "x" + image.height + (pic ? " fed" : ""), turned: k, slid, orderOffM: off, farMm: +(far * 1000).toFixed(3) }; }
    return said; }, { want, tier })));
  await still("as_it_stands");
  for (const p of picks) { const [name, spec0] = p.split("="); const fm = spec0.match(/\+flat([0-9.]+)$/); const spec = spec0.replace(/\+flat[0-9.]+$/, ""); const lm = spec.match(/\+lean([0-9.]+)$/); const turn = spec.endsWith("+turn") || !!lm; const dir = spec.replace(/\+(turn|lean[0-9.]+)$/, "");
    await set({ turn, lean: lm ? Number(lm[1]) : 0, flat: fm ? flatOf : null, flatBy: fm ? Number(fm[1]) : 0, pic: dir === "-" ? null : "data:image/png;base64," + readFileSync(join(dir, file)).toString("base64") }); await still(name); }
  await set({}); await still("after_all_back");
} catch (e) { console.error(String(e && e.stack ? e.stack : e).slice(0, 900)); code = 1; } finally { await close(); }
process.exit(code);
