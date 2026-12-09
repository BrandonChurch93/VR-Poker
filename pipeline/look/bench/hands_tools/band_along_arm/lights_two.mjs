// A print, no build (ruling B5259 (2b), second part): the same frame with the hands' own fill terms of the page's light
// shader set by their uniforms, on the page alone, for one draw each. No file of the light's is touched.
//   fill_colour_zero : uHandFillColor = 0 (no cuff key, no cuff fill, no cuff lift): the sleeve by the room's lights alone
//   bulb_overhead    : uHandBulbPos set 1 km straight above the table, so every px lies inside the lamp's cone for the
//                      key's gate: the cuff key is off, the cuff fill and the lift stay
//   no_lights_bulb_overhead : the same with every light of the room unseen: the cuff fill alone
import { writeFileSync, mkdirSync } from "node:fs";
import { resolve, join } from "node:path";
import { args, formatOf, openPage, pngOf } from "../../../../../tools/lib/page.mjs";
import { config } from "../../../../../tools/lib/paths.mjs";
const a = args(); const cfg = config();
const tier = a.flag("tier", "rough"); const format = formatOf(a.flag("format", "2720x1530"), cfg);
const outDir = resolve(a.flag("out", "/tmp/lights_two")); mkdirSync(outDir, { recursive: true });
const { page, close } = await openPage({ width: format.width, height: format.height, tier, seed: 1987, query: { preset: "hand.whole" } });
let code = 0;
try {
  await page.evaluate(async () => { const t = await window.vrPoker.makeTake({ preset: "hand.whole", seed: 1987, ticks: 1700 }); await window.vrPoker.loadTake(t.text); });
  writeFileSync(join(outDir, "as_it_stands.png"), pngOf(await page.evaluate(() => window.vrPoker.still("eyes", 833))));
  const found = await page.evaluate(() => {
    const lights = window.vrPokerWorld && window.vrPokerWorld.lights;
    if (!lights || !lights.group) return { error: "the room's live lights are not on the page" };
    let top = lights.group; while (top.parent) top = top.parent;
    window.__mode = { fill: null, bulb: null, dark: false }; window.__seen = [];
    top.onBeforeRender = function (renderer) {
      const m = window.__mode; let n = 0;
      top.traverse((o) => {
        if (o.isLight) { if (o.__was === undefined) o.__was = o.visible; o.visible = o.__was && !m.dark; }
        if (o.isMesh && /^(left|right)_(hand|denim_cuff)/.test(o.name) && o.material) {
          for (const mat of Array.isArray(o.material) ? o.material : [o.material]) {
            const p = renderer.properties.get(mat); const u = p && p.uniforms; if (!u || !u.uHandFillColor) continue; n++;
            if (window.__seen.length < 4) window.__seen.push({ mesh: o.name, fill: u.uHandFillColor.value.toArray(), bulb: u.uHandBulbPos.value.toArray() });
            if (m.fill) u.uHandFillColor.value.set(m.fill[0], m.fill[1], m.fill[2]);
            if (m.bulb) u.uHandBulbPos.value.set(m.bulb[0], m.bulb[1], m.bulb[2]);
          }
        }
      });
      window.__reached = n;
    };
    return { ok: true };
  });
  if (found.error) throw new Error(found.error);
  const draw = async (name, mode) => {
    const r = await page.evaluate(async (md) => { window.__mode = md; const url = await window.vrPoker.still("eyes", 833); return { url, reached: window.__reached, seen: window.__seen }; }, mode);
    writeFileSync(join(outDir, name + ".png"), pngOf(r.url)); console.log(`drawn: ${name}; materials reached ${r.reached}; first read ${JSON.stringify(r.seen[0])}`);
  };
  await draw("hook_set_nothing_changed", { fill: null, bulb: null, dark: false });
  await draw("fill_colour_zero", { fill: [0, 0, 0], bulb: null, dark: false });
  await draw("bulb_overhead", { fill: null, bulb: [0, 1000, 0.4], dark: false });
  await draw("no_lights_bulb_overhead", { fill: null, bulb: [0, 1000, 0.4], dark: true });
  await draw("no_lights", { fill: null, bulb: null, dark: true });
  await draw("after_all_back", { fill: null, bulb: null, dark: false });
} catch (e) { console.error(String(e && e.stack ? e.stack : e)); code = 1; } finally { await close(); }
process.exit(code);
