// A print, no build (ruling B5259 (2b)): seed 1987, frame 833, eyes, hand.whole, drawn with the page's lights one at a time.
// Nothing of the light's files is touched: on the page alone, before each draw, every light but one is made unseen.
// First a draw with nothing changed (it must read as the standing still), last a draw with every light unseen.
import { writeFileSync, mkdirSync } from "node:fs";
import { resolve, join } from "node:path";
import { args, formatOf, openPage, pngOf } from "../../../../../tools/lib/page.mjs";
import { config } from "../../../../../tools/lib/paths.mjs";
const a = args(); const cfg = config();
const tier = a.flag("tier", "rough"); const format = formatOf(a.flag("format", "2720x1530"), cfg);
const outDir = resolve(a.flag("out", "/tmp/lights_one")); mkdirSync(outDir, { recursive: true });
const { page, close } = await openPage({ width: format.width, height: format.height, tier, seed: 1987, query: { preset: "hand.whole" } });
let code = 0;
try {
  await page.evaluate(async () => { const t = await window.vrPoker.makeTake({ preset: "hand.whole", seed: 1987, ticks: 1700 }); await window.vrPoker.loadTake(t.text); });
  const first = await page.evaluate(() => window.vrPoker.still("eyes", 833));
  writeFileSync(join(outDir, "as_it_stands.png"), pngOf(first));
  const found = await page.evaluate(() => {
    const lights = window.vrPokerWorld && window.vrPokerWorld.lights;
    if (!lights || !lights.group) return { error: "the room's live lights are not on the page" };
    let top = lights.group; while (top.parent) top = top.parent;
    const list = []; const cloth = [];
    top.traverse((o) => {
      if (o.isLight) list.push({ name: o.name || o.type, type: o.type, intensity: o.intensity, visible: o.visible, shadow: !!o.castShadow, parent: o.parent ? o.parent.name : "" });
      if (o.isMesh && /hand|cuff|denim/i.test(o.name) && !/shadow/i.test(o.name) && o.material) {
        const m = Array.isArray(o.material) ? o.material[0] : o.material;
        cloth.push({ mesh: o.name, type: m.type, envMap: !!m.envMap, envMapIntensity: m.envMapIntensity, lightMap: !!m.lightMap, aoMap: !!m.aoMap, aoMapIntensity: m.aoMapIntensity, emissive: m.emissive ? m.emissive.getHex() : null, emissiveMap: !!m.emissiveMap, roughness: m.roughness, metalness: m.metalness, sheen: m.sheen, normalScale: m.normalScale ? [m.normalScale.x, m.normalScale.y] : null });
      }
    });
    window.__keep = null; window.__top = top;
    const before = top.onBeforeRender;
    top.onBeforeRender = function (...r) {
      if (window.__keep !== null) top.traverse((o) => { if (o.isLight) { if (o.__was === undefined) o.__was = o.visible; o.visible = o.__was && (o.name || o.type) === window.__keep; } });
      else top.traverse((o) => { if (o.isLight && o.__was !== undefined) { o.visible = o.__was; delete o.__was; } });
      if (before) before.apply(this, r);
    };
    return { list, cloth, env: !!top.environment, background: top.background ? (top.background.isColor ? "#" + top.background.getHexString() : "a picture") : null, isScene: !!top.isScene };
  });
  if (found.error) throw new Error(found.error);
  writeFileSync(join(outDir, "lights.json"), JSON.stringify(found, null, 1));
  console.log(`scene ${found.isScene}; environment ${found.env}; ${found.list.length} lights`);
  for (const l of found.list) console.log(`  ${l.name} | ${l.type} | intensity ${l.intensity.toFixed(4)} | seen ${l.visible} | shadow ${l.shadow}`);
  for (const c of found.cloth) console.log(`  cloth ${c.mesh}: ${JSON.stringify(c)}`);
  const names = found.list.filter((l) => l.visible && l.intensity > 0).map((l) => l.name);
  const again = await page.evaluate(() => window.vrPoker.still("eyes", 833));
  writeFileSync(join(outDir, "hook_set_nothing_changed.png"), pngOf(again));
  for (const name of [...names, "(none)"]) {
    const url = await page.evaluate((n) => { window.__keep = n; return window.vrPoker.still("eyes", 833); }, name);
    writeFileSync(join(outDir, `only_${name.replace(/[^a-z0-9-]+/gi, "_")}.png`), pngOf(url)); console.log(`drawn: only ${name}`);
  }
  const back = await page.evaluate(() => { window.__keep = null; return window.vrPoker.still("eyes", 833); });
  writeFileSync(join(outDir, "after_all_back.png"), pngOf(back));
} catch (e) { console.error(String(e && e.stack ? e.stack : e)); code = 1; } finally { await close(); }
process.exit(code);
