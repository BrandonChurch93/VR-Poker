import { openPage } from "/home/user/workspace/VR-Poker/tools/lib/page.mjs";
const tier = process.argv[2] ?? "rough";
const { page, close } = await openPage({ width: 1360, height: 765, tier, seed: 1987, query: { preset: "gag.use.flare.strike" } });
const out = await page.evaluate(async () => {
  const w = window, v = w.vrPoker;
  const t = await v.makeTake({ preset: "gag.use.flare.strike", seed: 1987 });
  await v.loadTake(t.text); await v.still("eyes", 475);
  let scene = w.vrPokerWorld.lights.group; while (scene.parent) scene = scene.parent;
  scene.updateMatrixWorld(true);
  const res = [];
  scene.traverse((o) => {
    if (!o.isMesh || !["tablerail", "tablerailtape", "tablefelt"].includes(o.name)) return;
    const p = o.geometry.attributes.position, e = o.matrixWorld.elements; const ys = []; const rs = [];
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const wx = e[0] * x + e[4] * y + e[8] * z + e[12], wy = e[1] * x + e[5] * y + e[9] * z + e[13], wz = e[2] * x + e[6] * y + e[10] * z + e[14]; ys.push(wy); rs.push(Math.hypot(wx, wz)); }
    const top = Math.max(...ys); const hist = {}; let rTopLo = 9, rTopHi = 0, rLo = 9, rHi = 0;
    for (let i = 0; i < ys.length; i++) { const k = (Math.round(ys[i] * 1000) / 1000).toFixed(3); hist[k] = (hist[k] || 0) + 1; rLo = Math.min(rLo, rs[i]); rHi = Math.max(rHi, rs[i]); if (ys[i] > top - 0.0005) { rTopLo = Math.min(rTopLo, rs[i]); rTopHi = Math.max(rTopHi, rs[i]); } }
    res.push({ name: o.name, n: p.count, top, low: Math.min(...ys), rLo, rHi, rTopLo, rTopHi, hist: Object.entries(hist).sort((a, b) => b[0] - a[0]).slice(0, 8) });
  });
  return res;
});
await close();
for (const r of out) console.log(`${tier} ${r.name}: ${r.n} points, y ${r.low.toFixed(4)} to ${r.top.toFixed(4)}, radius ${r.rLo.toFixed(4)} to ${r.rHi.toFixed(4)}; the highest points lie at radius ${r.rTopLo.toFixed(4)} to ${r.rTopHi.toFixed(4)}; highest heights (m: points) ${r.hist.map((q) => q.join(": ")).join(", ")}`);
