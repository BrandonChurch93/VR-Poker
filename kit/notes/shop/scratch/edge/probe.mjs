import { openPage } from "/home/user/workspace/VR-Poker/tools/lib/page.mjs";
const { page, close } = await openPage({ width: 1360, height: 765, tier: process.argv[2] ?? "rough", seed: 1987, query: { preset: "gag.use.flare.strike" } });
const out = await page.evaluate(async () => {
  const w = window, v = w.vrPoker;
  const t = await v.makeTake({ preset: "gag.use.flare.strike", seed: 1987 });
  await v.loadTake(t.text);
  await v.still("eyes", 475);
  let scene = w.vrPokerWorld.lights.group; while (scene.parent) scene = scene.parent;
  const rows = [];
  const st = v.state();
  rows.push("men keys: " + JSON.stringify(Object.keys(st.men ?? {})) + " Sal keys: " + JSON.stringify(Object.keys(st.men?.Sal ?? {})).slice(0, 400));
  rows.push("world keys: " + JSON.stringify(Object.keys(w.vrPokerWorld)).slice(0, 600));
  scene.traverse((o) => {
    if (typeof o.name !== "string" || !/head|face|skin|skull/i.test(o.name)) return;
    let path = []; let p = o; while (p && path.length < 5) { path.push(p.name || p.type); p = p.parent; }
    let box = "";
    if (o.isMesh && o.geometry) { o.updateMatrixWorld(true); if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld); box = ` box ${[b.min.x, b.min.y, b.min.z, b.max.x, b.max.y, b.max.z].map((q) => q.toFixed(3)).join(" ")} skinned ${!!o.isSkinnedMesh} visible ${o.visible}`; }
    else { const e = o.matrixWorld.elements; box = ` at ${[e[12], e[13], e[14]].map((q) => q.toFixed(3)).join(" ")}`; }
    rows.push(`${o.type} ${path.join(" < ")}${box}`);
  });
  return rows;
});
await close();
console.log(out.slice(0, 60).join("\n"));
