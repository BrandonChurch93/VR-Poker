// proj.mjs TIER FRAME OUTDIR: a read of the page's state on the standing tree, nothing fed, nothing changed. The frame is posed and drawn
// (still "posed"), then each corner of both cuffs is placed in the still by the page's own bones and camera (the camera caught as the cuff
// is drawn) and written to OUTDIR/corners.json: per mesh, [index, u, v (file), x px, y px, depth, facing, the corner's place in the room x, y, z in m]; and the eye's place. "facing" is the corner's normal
// against the way to the eye (over 0 it faces the eye). A second still ("after") is drawn with the catching off.
import { writeFileSync, mkdirSync } from "node:fs";
import { resolve, join } from "node:path";
import { formatOf, openPage, pngOf } from "/home/user/workspace/VR-Poker/tools/lib/page.mjs";
import { config } from "/home/user/workspace/VR-Poker/tools/lib/paths.mjs";
const [tier, frame, out] = process.argv.slice(2); const outDir = resolve(out); mkdirSync(outDir, { recursive: true });
const format = formatOf("2720x1530", config());
const { page, close } = await openPage({ width: format.width, height: format.height, tier, seed: 1987, query: { preset: "hand.whole" } });
let code = 0;
try {
  await page.evaluate(async () => { const t = await window.vrPoker.makeTake({ preset: "hand.whole", seed: 1987, ticks: 1700 }); await window.vrPoker.loadTake(t.text); });
  const still = async (name) => { writeFileSync(join(outDir, name + ".png"), pngOf(await page.evaluate((f) => window.vrPoker.still("eyes", f), Number(frame)))); console.log("drawn: " + name + " " + new Date().toISOString().slice(11, 19)); };
  await still("before");
  await page.evaluate(({ tier }) => { const lights = window.vrPokerWorld.lights; let top = lights.group; while (top.parent) top = top.parent; const cuffs = [];
    top.traverse((o) => { if (o.isMesh && (tier === "film" ? /^(left|right)_denim_cuff$/ : /^(left|right)_hand$/).test(o.name)) cuffs.push(o); });
    window.__cuffs = cuffs; window.__cams = []; for (const o of cuffs) { o.userData.__obr = o.onBeforeRender; o.onBeforeRender = function (r, s, camera) { window.__cams.push({ mesh: o.name, persp: !!camera.isPerspectiveCamera, proj: camera.projectionMatrix.toArray(), inv: camera.matrixWorldInverse.toArray(), world: camera.matrixWorld.toArray() }); }; } }, { tier });
  await still("posed");
  const got = await page.evaluate(({ W, H }) => { const out = { cams: window.__cams.length, persp: window.__cams.filter((c) => c.persp).length, meshes: {} };
    const sample = window.__cuffs[0]; const V = sample.position.constructor; const M = sample.matrixWorld.constructor;
    for (const o of window.__cuffs) { const cs = window.__cams.filter((c) => c.mesh === o.name && c.persp); const c = cs[cs.length - 1]; if (!c) { out.meshes[o.name] = { err: "no camera" }; continue; }
      const proj = new M().fromArray(c.proj), inv = new M().fromArray(c.inv), eye = new V().setFromMatrixPosition(new M().fromArray(c.world)); const g = o.geometry; const pos = g.getAttribute("position"), uv = g.getAttribute("uv"), nor = g.getAttribute("normal");
      o.updateMatrixWorld(true); if (o.isSkinnedMesh) o.skeleton.update(); const rows = []; const p = new V(), q = new V(), n = new V();
      for (let i = 0; i < pos.count; i++) { if (o.isSkinnedMesh) o.getVertexPosition(i, p); else p.fromBufferAttribute(pos, i); p.applyMatrix4(o.matrixWorld);
        n.fromBufferAttribute(nor, i); q.fromBufferAttribute(pos, i).addScaledVector(n, 0.001); if (o.isSkinnedMesh) { const save = pos.getX(i), sy = pos.getY(i), sz = pos.getZ(i); pos.setXYZ(i, q.x, q.y, q.z); o.getVertexPosition(i, q); pos.setXYZ(i, save, sy, sz); } q.applyMatrix4(o.matrixWorld);
        const nw = q.clone().sub(p).normalize(); const facing = nw.dot(eye.clone().sub(p).normalize()); const s = p.clone().applyMatrix4(inv).applyMatrix4(proj);
        rows.push([i, +uv.getX(i).toFixed(5), +uv.getY(i).toFixed(5), +((s.x * 0.5 + 0.5) * W).toFixed(2), +((0.5 - s.y * 0.5) * H).toFixed(2), +s.z.toFixed(5), +facing.toFixed(3), +p.x.toFixed(5), +p.y.toFixed(5), +p.z.toFixed(5)]); }
      out.meshes[o.name] = { skinned: !!o.isSkinnedMesh, count: pos.count, calls: cs.length, eye: eye.toArray(), rows }; }
    for (const o of window.__cuffs) o.onBeforeRender = o.userData.__obr; return out; }, { W: format.width, H: format.height });
  writeFileSync(join(outDir, "corners.json"), JSON.stringify(got)); console.log("cams " + got.cams + " persp " + got.persp + " " + Object.entries(got.meshes).map(([k, v]) => k + ": " + (v.err ?? ("skinned " + v.skinned + " count " + v.count + " calls " + v.calls))).join(" | "));
  await still("after");
} catch (e) { console.error(String(e && e.stack ? e.stack : e).slice(0, 900)); code = 1; } finally { await close(); }
process.exit(code);
