// Scratch (B4863 (4)): ONE draw in flat part colours, to name the mesh under a box of px.
import { openPage, pngOf } from "/home/user/workspace/VR-Poker/tools/lib/page.mjs";
import { writeFileSync } from "node:fs";
const tier = process.argv[2] ?? "rough";
const tick = Number(process.argv[3] ?? 950);
const { page, close } = await openPage({ width: 1360, height: 765, tier, seed: 1987, query: { preset: "gag.use.flare.strike" } });
const out = await page.evaluate(async ({ tick }) => {
  const w = window, v = w.vrPoker;
  const t = await v.makeTake({ preset: "gag.use.flare.strike", seed: 1987 });
  await v.loadTake(t.text);
  const plain = await v.still("eyes", tick / 2);
  let scene = w.vrPokerWorld.lights.group; while (scene.parent) scene = scene.parent;
  let Basic = null;
  scene.traverse((o) => { const ms = Array.isArray(o.material) ? o.material : o.material ? [o.material] : []; for (const m of ms) if (!Basic && m.isMeshBasicMaterial) Basic = m.constructor; });
  if (!Basic) return { error: "no MeshBasicMaterial in the scene" };
  const rows = []; const kept = []; const mats = [];
  let n = 0;
  scene.traverse((o) => {
    if (!(o.isMesh || o.isSprite || o.isPoints || o.isLine)) return;
    let p = o, flare = false; const path = [];
    while (p) { if (typeof p.name === "string" && p.name.startsWith("shop.flare")) flare = true; if (path.length < 6) path.push(p.name || p.type); p = p.parent; }
    if (flare || !o.isMesh) { kept.push([o, "mask", o.layers.mask]); o.layers.mask = 0; return; }
    n += 1;
    const m = new Basic({ toneMapped: false, fog: false }); m.side = 2;
    kept.push([o, "material", o.material]);
    rows.push({ id: n, path: path.join(" < "), was: Array.isArray(o.material) ? o.material.map((q) => q.name).join("/") : o.material?.name ?? "" });
    o.material = m; mats.push([n, m]);
  });
  const planes = [];
  for (let b = 0; b < 8; b++) { for (const [id, m] of mats) m.color.setRGB(...((id >> b) & 1 ? [1, 1, 1] : [0, 0, 0])); planes.push(await v.still("eyes", tick / 2)); }
  for (const [o, what, was] of kept) { if (what === "mask") o.layers.mask = was; else { o.material.dispose(); o.material = was; } }
  return { rows, urls: [plain, ...planes] };
}, { tick });
await close();
if (out.error) { console.log(out.error); process.exit(1); }
writeFileSync(`/dev/shm/edge/ids.${tier}.${tick}.plain.png`, pngOf(out.urls[0]));
for (let b = 0; b < 8; b++) writeFileSync(`/dev/shm/edge/ids.${tier}.${tick}.bit${b}.png`, pngOf(out.urls[1 + b]));
writeFileSync(`/dev/shm/edge/ids.${tier}.${tick}.json`, JSON.stringify(out.rows));
console.log(`${tier} tick ${tick}: ${out.rows.length} meshes drawn flat`);
