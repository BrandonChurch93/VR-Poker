// probe6.mjs TIER: the cuff's material as the page holds it, printed (a read; nothing is changed, nothing is drawn but the page's own first frame)
import { formatOf, openPage } from "/home/user/workspace/VR-Poker/tools/lib/page.mjs";
import { config } from "/home/user/workspace/VR-Poker/tools/lib/paths.mjs";
const [tier] = process.argv.slice(2); const format = formatOf("2720x1530", config());
const { page, close } = await openPage({ width: format.width, height: format.height, tier, seed: 1987, query: { preset: "hand.whole" } });
let code = 0;
try {
  await page.evaluate(async () => { const t = await window.vrPoker.makeTake({ preset: "hand.whole", seed: 1987, ticks: 1700 }); await window.vrPoker.loadTake(t.text); });
  console.log(JSON.stringify(await page.evaluate((tier) => {
    const lights = window.vrPokerWorld.lights; let top = lights.group; while (top.parent) top = top.parent; const said = {};
    top.traverse((o) => { if (!(o.isMesh && (tier === "film" ? /^(left|right)_denim_cuff$/ : /^(left|right)_hand$/).test(o.name))) return; const m = o.material; const pic = (t) => (t ? t.image.width + "x" + t.image.height + " aniso " + t.anisotropy + " ch " + t.channel + " " + t.colorSpace : null);
      const col = (c) => (c ? "#" + c.getHexString() : null);
      said[o.name] = { mat: m.name, type: m.type, color: col(m.color), roughness: m.roughness, metalness: m.metalness, map: pic(m.map), roughnessMap: pic(m.roughnessMap), metalnessMap: pic(m.metalnessMap), normalMap: pic(m.normalMap), normalScale: m.normalScale ? [m.normalScale.x, m.normalScale.y] : null, aoMap: pic(m.aoMap), aoMapIntensity: m.aoMapIntensity, envMapIntensity: m.envMapIntensity, specularIntensity: m.specularIntensity, specularColor: col(m.specularColor), specularIntensityMap: pic(m.specularIntensityMap), specularColorMap: pic(m.specularColorMap), ior: m.ior, sheen: m.sheen, sheenColor: col(m.sheenColor), sheenRoughness: m.sheenRoughness, clearcoat: m.clearcoat, emissive: col(m.emissive), side: m.side, flatShading: m.flatShading, vertexColors: m.vertexColors, receiveShadow: o.receiveShadow, castShadow: o.castShadow, onBeforeCompile: String(m.onBeforeCompile).length, defines: m.defines }; });
    return said; }, tier), null, 0));
} catch (e) { console.error(String(e && e.stack ? e.stack : e).slice(0, 900)); code = 1; } finally { await close(); }
process.exit(code);
