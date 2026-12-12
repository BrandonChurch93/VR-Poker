L=open('/dev/shm/b6568/draw3.mjs').read().split('\n')
head=L[3:34]
assert head[0].startswith('import fs') and head[-1].startswith('console.log(`${tier} ready')
new = r'''
// SCRATCH B6637 (6): ONE page, night.first, env SEED, env FIRST: stepped to FIRST+8 and drawn TWICE from the seat ("eyes") at that one tick:
// A with the head's normal map off (every material under sal_head_mount that has one; put back after); B with the spot "world.light.lamp"
// alone held at 0 (the hemisphere "world.light.lamp-bounce" left on; put back after). The page's error lines are counted after the page is
// ready, after the step (no draw), after A and after B, so the log tells where an error falls. No pose is changed; no file of the tree is written.
const sec = () => ((Date.now() - t0) / 1000).toFixed(1);
const errs = () => consoleLines.filter((l) => /error/i.test(l)).length;
const save = (name, url) => fs.writeFileSync(path.join(out, `S6.${tier}.n${SEED}.${name}.png`), Buffer.from(url.split(",")[1], "base64"));
console.log(`E error lines after the page is ready: ${errs()}`);
const s0 = await page.evaluate(({ FIRST }) => { const v = window.vrPoker; const auto = v.setAutoplay(true); v.step(FIRST + 8 - v.state().tick); return { auto, at: v.state().tick }; }, { FIRST });
console.log(`T stepped to ${s0.at} at ${sec()} s; autoplay ${s0.auto}`); console.log(`E error lines after the step, before any draw: ${errs()}`);
const a = await page.evaluate(() => {
  const v = window.vrPoker, T = window.__THREE, s = window.__gs, renderer = window.__rr, W = renderer.domElement.width, H = renderer.domElement.height;
  const mount = s.scene.getObjectByName("sal_head_mount"); const held = [];
  mount.traverse((o) => { if (!o.isMesh) return; for (const m of Array.isArray(o.material) ? o.material : [o.material]) if (m && m.normalMap && !held.some((h) => h.m === m)) { held.push({ m, was: m.normalMap, on: `${o.name}|${m.name}` }); m.normalMap = null; m.needsUpdate = true; } });
  let url = null, err = null; try { url = v.still("eyes"); } catch (e) { err = String(e); }
  for (const h of held) { h.m.normalMap = h.was; h.m.needsUpdate = true; }
  s.scene.updateMatrixWorld(true); s.camera.updateMatrixWorld(true);
  const hp = s.scene.getObjectByName("sal_hold_R").getWorldPosition(new T.Vector3()).project(s.camera);
  return { url, err, off: held.map((h) => h.on), holdPx: [((hp.x + 1) / 2) * W, ((1 - hp.y) / 2) * H], at: v.state().tick };
});
if (a.url) save("nonormal", a.url); console.log(`T A, the head's normal map off, drawn at ${sec()} s: off on ${a.off.join("; ") || "NONE"}; page at ${a.at}; the hold's px ${a.holdPx.map((n) => n.toFixed(1)).join(",")}${a.err ? " | ERROR " + a.err.slice(0, 200) : ""}`);
await new Promise((r) => setTimeout(r, 300)); console.log(`E error lines after draw A: ${errs()}`);
const b = await page.evaluate(() => {
  const v = window.vrPoker, s = window.__gs; const o = s.scene.getObjectByName("world.light.lamp"); const bounce = s.scene.getObjectByName("world.light.lamp-bounce");
  if (!o) return { url: null, err: "world.light.lamp not found", was: null };
  const was = o.intensity; Object.defineProperty(o, "intensity", { get: () => 0, set: () => {}, configurable: true });
  let url = null, err = null; try { url = v.still("eyes"); } catch (e) { err = String(e); }
  Object.defineProperty(o, "intensity", { value: was, writable: true, configurable: true, enumerable: true });
  return { url, err, was, type: o.type, bounce: bounce ? bounce.intensity : null };
});
if (b.url) save("spotout", b.url); console.log(`T B, the spot alone out, drawn at ${sec()} s: ${b.type} "world.light.lamp" was ${b.was}, held at 0; "world.light.lamp-bounce" left at ${b.bounce}${b.err ? " | ERROR " + b.err.slice(0, 200) : ""}`);
await new Promise((r) => setTimeout(r, 300)); console.log(`E error lines after draw B: ${errs()}`);
consoleLines.forEach((l, i) => { if (/error/i.test(l)) console.log(`page line ${i} of ${consoleLines.length}: ` + l.slice(0, 400)); });
await browser.close();
stop();
process.exit(0);
'''.strip('\n').split('\n')
open('/dev/shm/b6637/draw6.mjs','w').write('\n'.join(head+new)+'\n')
