// page_draw.mjs --out DIR name=PICTURES_DIR ...   (a read, the lead's B5780 (2): a page fed from /tmp; no bar is called MET on it)
// The rough page of the tree as it stands, seed 1987, the take of 1,700 ticks, frame 833 from the seat's eyes. First the
// frame as it stands; then, for each name, the hands' one material draws PICTURES_DIR/denim_color.png in place of
// its colour picture (and PICTURES_DIR/denim_normal.png in place of its normal picture when name ends in "+n"),
// on the page alone, for that draw; last the frame with all put back. No file of the repo is read for writing.
import { writeFileSync, readFileSync, mkdirSync, existsSync } from "node:fs";
import { resolve, join } from "node:path";
import { args, formatOf, openPage, pngOf } from "/home/user/workspace/VR-Poker/tools/lib/page.mjs";
import { config } from "/home/user/workspace/VR-Poker/tools/lib/paths.mjs";
const a = args(); const cfg = config();
const format = formatOf(a.flag("format", "2720x1530"), cfg);
const frame = Number(a.flag("frame", "833")); const ticks = Number(a.flag("ticks", "1700"));
const outDir = resolve(a.flag("out", "/tmp/wp/b1/out")); mkdirSync(outDir, { recursive: true });
const picks = process.argv.slice(2).filter((s) => s.includes("=") && !s.startsWith("--"));
const { page, close } = await openPage({ width: format.width, height: format.height, tier: "film", seed: 1987, query: { preset: "hand.whole" } });
let code = 0;
try {
  await page.evaluate(async (ticks) => { const t = await window.vrPoker.makeTake({ preset: "hand.whole", seed: 1987, ticks }); await window.vrPoker.loadTake(t.text); }, ticks);
  const still = async (name) => { writeFileSync(join(outDir, name + ".png"), pngOf(await page.evaluate((f) => window.vrPoker.still("eyes", f), frame))); console.log("drawn: " + name + " " + new Date().toISOString().slice(11, 19)); };
  await still("as_it_stands");
  for (const pick of picks) {
    const [name, dir] = pick.split("=");
    const colour = "data:image/png;base64," + readFileSync(join(dir, "denim_color.png")).toString("base64");
    const nfile = join(dir, "denim_normal.png");
    const normal = name.endsWith("+n") && existsSync(nfile) ? "data:image/png;base64," + readFileSync(nfile).toString("base64") : null;
    const n = await page.evaluate(async ({ colour, normal }) => {
      const bitmap = async (url) => createImageBitmap(await (await fetch(url)).blob(), { premultiplyAlpha: "none", colorSpaceConversion: "none" });
      const c = await bitmap(colour); const nm = normal ? await bitmap(normal) : null;
      const lights = window.vrPokerWorld.lights; let top = lights.group; while (top.parent) top = top.parent; let k = 0;
      top.traverse((o) => { if (!(o.isMesh && o.material && o.material.map && /denim/.test(o.material.name + " " + o.name))) return; const m = o.material;
        if (m.map.__was === undefined) m.map.__was = m.map.image; if (m.normalMap && m.normalMap.__was === undefined) m.normalMap.__was = m.normalMap.image;
        m.map.image = c; m.map.needsUpdate = true; if (m.normalMap) { m.normalMap.image = nm ?? m.normalMap.__was; m.normalMap.needsUpdate = true; } k++; });
      return { k, w: c.width, h: c.height };
    }, { colour, normal });
    console.log(`${name}: ${n.k} materials, picture ${n.w} x ${n.h}${normal ? ", with its normal picture" : ""}`);
    await still(name.replace("+n", "_n"));
  }
  await page.evaluate(() => { const lights = window.vrPokerWorld.lights; let top = lights.group; while (top.parent) top = top.parent;
    top.traverse((o) => { if (!(o.isMesh && o.material && o.material.map && o.material.map.__was !== undefined)) return; const m = o.material;
      m.map.image = m.map.__was; m.map.needsUpdate = true; if (m.normalMap && m.normalMap.__was !== undefined) { m.normalMap.image = m.normalMap.__was; m.normalMap.needsUpdate = true; } }); });
  await still("after_all_back");
} catch (e) { console.error(String(e && e.stack ? e.stack : e).slice(0, 900)); code = 1; } finally { await close(); }
process.exit(code);
