// dump.mjs TIER OUT.json: the right cuff's corners as the page holds them at rest (place, normal, uv, _part), a read
import { writeFileSync } from "node:fs";
import { formatOf, openPage } from "/home/user/workspace/VR-Poker/tools/lib/page.mjs";
import { config } from "/home/user/workspace/VR-Poker/tools/lib/paths.mjs";
const tier = process.argv[2]; const format = formatOf("2720x1530", config());
const { page, close } = await openPage({ width: format.width, height: format.height, tier, seed: 1987, query: { preset: "hand.whole" } });
try {
  const r = await page.evaluate(() => { const lights = window.vrPokerWorld.lights; let top = lights.group; while (top.parent) top = top.parent; const out = {};
    top.traverse((o) => { if (!(o.isMesh && /^(left|right)_(hand|denim_cuff)$/.test(o.name))) return; const g = o.geometry; const a = (n) => { const t = g.getAttribute(n); return t ? { size: t.itemSize, v: Array.from(t.array).map((x) => +x.toFixed(5)) } : null; };
      out[o.name] = { position: a("position"), normal: a("normal"), uv: a("uv"), part: a("_part"), main: g.userData.shadowHand ? g.userData.shadowHand.main : null, index: g.index ? g.index.count : null }; });
    return out; });
  writeFileSync(process.argv[3], JSON.stringify(r)); console.log(Object.keys(r).join(","));
} catch (e) { console.error(String(e && e.stack ? e.stack : e).slice(0, 900)); } finally { await close(); }
process.exit(0);
