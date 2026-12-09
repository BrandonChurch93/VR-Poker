import { openPage } from "/home/user/workspace/VR-Poker/tools/lib/page.mjs";
const { page, close } = await openPage({ width: 1360, height: 765, tier: process.argv[2] ?? "rough", seed: 1987, query: { preset: "gag.use.flare.strike" } });
const out = await page.evaluate(async () => {
  const w = window, v = w.vrPoker;
  const t = await v.makeTake({ preset: "gag.use.flare.strike", seed: 1987 });
  await v.loadTake(t.text);
  await v.still("eyes", 475);
  let scene = w.vrPokerWorld.lights.group; while (scene.parent) scene = scene.parent;
  const rows = [];
  scene.traverse((o) => {
    if (!o.isMesh) return;
    const path = []; let p = o; while (p && path.length < 5) { path.push(p.name || p.type); p = p.parent; }
    const g = o.geometry; if (!g.boundingBox) g.computeBoundingBox();
    const b = g.boundingBox; o.updateWorldMatrix(true, false);
    const c = b.getCenter(new b.min.constructor()).applyMatrix4(o.matrixWorld);
    const s = b.getSize(new b.min.constructor());
    rows.push(`${path.join(" < ")} | centre ${c.x.toFixed(2)} ${c.y.toFixed(2)} ${c.z.toFixed(2)} | size ${s.x.toFixed(2)} ${s.y.toFixed(2)} ${s.z.toFixed(2)} | vis ${o.visible} | mat ${Array.isArray(o.material) ? o.material.map((m) => m.name).join("/") : o.material?.name}`);
  });
  return rows;
});
await close();
console.log(out.join("\n"));
