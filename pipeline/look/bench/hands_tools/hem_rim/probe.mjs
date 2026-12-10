// probe.mjs TIER: what the page draws the cuff with (a read; nothing of the repo is written)
import { args, formatOf, openPage } from "/home/user/workspace/VR-Poker/tools/lib/page.mjs";
import { config } from "/home/user/workspace/VR-Poker/tools/lib/paths.mjs";
const tier = process.argv[2]; const cfg = config(); const format = formatOf("2720x1530", cfg);
const { page, close } = await openPage({ width: format.width, height: format.height, tier, seed: 1987, query: { preset: "hand.whole" } });
try {
  await page.evaluate(async () => { const t = await window.vrPoker.makeTake({ preset: "hand.whole", seed: 1987, ticks: 1700 }); await window.vrPoker.loadTake(t.text); });
  await page.evaluate(() => window.vrPoker.still("eyes", 833));
  const r = await page.evaluate(() => {
    const lights = window.vrPokerWorld.lights; let top = lights.group; while (top.parent) top = top.parent; const out = { meshes: [], lights: [], keys: Object.keys(window.vrPokerWorld) };
    const pic = (t) => t ? `${t.image?.width}x${t.image?.height} aniso ${t.anisotropy} min ${t.minFilter} mag ${t.magFilter} mips ${t.generateMipmaps} cs ${t.colorSpace}` : null;
    top.traverse((o) => {
      if (o.isLight) out.lights.push({ type: o.type, name: o.name, intensity: +o.intensity.toFixed(3), cast: !!o.castShadow, visible: o.visible, map: o.shadow && o.shadow.mapSize ? [o.shadow.mapSize.x, o.shadow.mapSize.y, o.shadow.bias, o.shadow.normalBias, o.shadow.radius] : null, pos: o.getWorldPosition ? o.getWorldPosition(new o.position.constructor()).toArray().map((v) => +v.toFixed(3)) : null });
      if (!(o.isMesh && o.material && /hand|denim|cuff|sleeve/i.test(o.name + " " + (o.material.name || "")))) return; const m = o.material; const g = o.geometry;
      const uv = g.getAttribute("uv"); let vs = {}; if (uv && /denim/.test(o.name + " " + m.name)) for (let i = 0; i < uv.count; i++) { const v = uv.getY(i); if (v > 0.17 && v < 0.21) { const k = v.toFixed(4); vs[k] = (vs[k] || 0) + 1; } }
      out.meshes.push({ name: o.name, mat: m.name, type: m.type, verts: g.getAttribute("position").count, cast: o.castShadow, recv: o.receiveShadow, rough: m.roughness, metal: m.metalness, env: m.envMapIntensity, sheen: m.sheen, sheenR: m.sheenRoughness, spec: m.specularIntensity, ns: m.normalScale ? m.normalScale.toArray() : null, ao: !!m.aoMap, aoI: m.aoMapIntensity, map: pic(m.map), nmap: pic(m.normalMap), rmap: pic(m.roughnessMap), hook: !!m.onBeforeCompile && m.onBeforeCompile.toString().length, attrs: Object.keys(g.attributes).join(","), normalType: g.getAttribute("normal")?.array?.constructor?.name, uvType: uv?.array?.constructor?.name, flipY: m.map ? m.map.flipY : null, vs });
    });
    return out;
  });
  console.log(JSON.stringify(r.lights)); console.log(r.keys.join(","));
  for (const m of r.meshes) { const vs = m.vs; delete m.vs; console.log(JSON.stringify(m)); const k = Object.keys(vs).sort(); if (k.length) console.log("   v rows: " + k.map((x) => x + ":" + vs[x]).join(" ").slice(0, 1500)); }
} catch (e) { console.error(String(e && e.stack ? e.stack : e).slice(0, 900)); } finally { await close(); }
process.exit(0);
