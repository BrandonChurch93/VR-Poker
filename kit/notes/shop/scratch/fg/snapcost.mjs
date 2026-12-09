// SCRATCH PRINT, NO BAR, NO ROW (the lead's B5305 (3) and (4), 1:22 PM MT, Dec 9, 2026): WHAT THE SNAP'S FRAME COSTS,
// PART BY PART, and HOW FAR THE SAME COMMIT IS FROM ITSELF IN MS.
// (A) P9's print: the scene's own draw (renderer.render of the frame's scene with the frame's camera into a target
//     of the still's size, shadows drawn, to after 1 px is read back), 5 draws, at the snap's tick + 2 (the first
//     sample after T + 1; a take's frames are 2 ticks apart), T + 120 and D + 60 (T + 300), done TWICE over in the
//     same page: the middle, the least and the greatest of each 5, and the second set's middle over the first
//     set's greatest. No bar is claimed.
// (B) the lens's draw through the camera thing's own lens (512 by 512, 45 degrees, near 0.05 m, shadows NOT drawn
//     again), with ONE GROUP OF SHAPES ALONE each time: draws and triangles of each group, so that what a
//     leaving-out saves is read and not guessed. A group is the first word of a shape's name (or of the nearest
//     named thing above it). And the whole lens's draw with the shadows drawn again, for the difference.
// Nothing under src/ is changed. `node snapcost.mjs <tree> [tiers]`
import { appendFileSync } from "node:fs";
import { openPage } from "/home/user/workspace/VR-Poker/tools/lib/page.mjs";
import { config } from "/home/user/workspace/VR-Poker/tools/lib/paths.mjs";
const cfg = config();
const TREE = process.argv[2] ?? "tree";
const SIZE = { width: 1360, height: 765 };
const HZ = cfg.clock.tickHz, PER = HZ / cfg.clock.captureFps;
const SNAP = `shop.use:${JSON.stringify({ item: "camera", kind: "snap", centerMan: null })}`;
const T = 600;
const script = [{ tick: 30, presses: ["shop.buy:camera"] }, { tick: T, presses: [SNAP] }];
const TICKS = T + 400;
const OUT = "/dev/shm/gp";
const log = (s) => { console.log(s); appendFileSync(`${OUT}/snapcost.${TREE}.txt`, s + "\n"); };
for (const tier of (process.argv[3] ?? "rough,film").split(",")) {
  const t0 = Date.now();
  const { page, close } = await openPage({ ...SIZE, tier, seed: 1987, query: { preset: "night.later" } });
  try {
    const r = await page.evaluate(async ({ script, ticks, T, PER, lensAt }) => {
      const w = window, v = w.vrPoker, out = { notes: [], frames: [] };
      let scene = w.vrPokerWorld.lights.group;
      while (scene.parent) scene = scene.parent;
      let renderer = null, renders = 0, lensJob = null, lastCam = null;
      const was = scene.onBeforeRender;
      let busy = false;
      scene.onBeforeRender = function (rnd, sc, camera, ...rest) {
        const ret = was.call(this, rnd, sc, camera, ...rest);
        if (busy) return ret;
        renderer = rnd; renders++; if (camera && camera.isPerspectiveCamera) lastCam = camera;
        if (lensJob && !lensJob.done && camera && camera.isPerspectiveCamera) {
          busy = true;
          try { lensJob.run(rnd, sc, camera); } catch (e) { out.notes.push(`the lens's draw threw: ${String(e && e.message ? e.message : e)}`); } finally { lensJob.done = true; busy = false; }
        }
        return ret;
      };
      const grab = { rnd: null, sc: null, cam: null };
      const direct = async (name, frame) => {
        await v.still("eyes", frame);
        const rnd = renderer, sc = scene, cam = lastCam;
        let RT = null; sc.traverse((o) => { if (!RT && o.isLight && o.shadow && o.shadow.map) RT = o.shadow.map.constructor; });
        if (!RT || !cam) { out.notes.push(`no target or camera for ${name}`); return; }
        const rt = new RT(1360, 765, { depthBuffer: true });
        const keep = { target: rnd.getRenderTarget(), reset: rnd.info.autoReset };
        const one = new Uint8Array(4);
        rnd.info.autoReset = true;
        const sets = [];
        busy = true;
        try {
          for (let set = 0; set < 2; set++) {
            const times = [];
            for (let k = 0; k < 6; k++) {
              const t = performance.now();
              rnd.setRenderTarget(rt); rnd.clear(); rnd.render(sc, cam);
              rnd.readRenderTargetPixels(rt, 680, 382, 1, 1, one);
              if (k > 0) times.push(performance.now() - t);
            }
            sets.push(times);
          }
          out.direct.push({ name, frame, tick: v.state()?.tick ?? null, sets, calls: rnd.info.render.calls, tris: rnd.info.render.triangles });
        } finally { busy = false; rnd.setRenderTarget(keep.target); rnd.info.autoReset = keep.reset; rt.dispose(); }
      };
      out.direct = [];
      const made = await v.makeTake({ preset: "night.later", seed: 1987, script, ticks });
      await v.loadTake(made.text);
      await direct("the snap's tick + 2", T / PER + 1);
      await direct("the snap's tick + 120", (T + 120) / PER);
      await direct("the snap's tick + 300 (D + 60)", (T + 300) / PER);
      // (5) the lens's draw, in a still of the frame after the snap's (the row is in the world from T + 1).
      await v.still("eyes", T / PER + 1);
      const s = v.state();
      const cam = (s?.things?.list ?? []).find((x) => x && x.kind === "camera" && x.where !== "away");
      out.camera = cam ? { id: cam.id, where: cam.where, p: [...cam.p], q: [...cam.q] } : null;
      if (cam) {
        const [x, y, z, ww] = cam.q, [ax, ay, az] = lensAt;
        const tx = 2 * (y * az - z * ay), ty = 2 * (z * ax - x * az), tz = 2 * (x * ay - y * ax);
        const at = [cam.p[0] + ax + ww * tx + (y * tz - z * ty), cam.p[1] + ay + ww * ty + (z * tx - x * tz), cam.p[2] + az + ww * tz + (x * ty - y * tx)];
        const q = [-z, ww, x, -y];
        lensJob = { done: false, run: (rnd, sc, camera) => {
          let RT = rnd.getRenderTarget() ? rnd.getRenderTarget().constructor : null;
          if (!RT) sc.traverse((o) => { if (!RT && o.isLight && o.shadow && o.shadow.map) RT = o.shadow.map.constructor; });
          const N = 512;
          const rt = new RT(N, N, { depthBuffer: true, generateMipmaps: false, minFilter: 1006, magFilter: 1006 });
          const keep = { target: rnd.getRenderTarget(), xr: rnd.xr.enabled, auto: rnd.shadowMap.autoUpdate, reset: rnd.info.autoReset };
          const lensCam = camera.clone();
          if (lensCam.parent) lensCam.parent.remove(lensCam);
          lensCam.clearViewOffset && lensCam.clearViewOffset();
          lensCam.matrixAutoUpdate = true; lensCam.matrixWorldAutoUpdate = true;
          lensCam.fov = 45; lensCam.aspect = 1; lensCam.near = 0.05; lensCam.zoom = 1; lensCam.updateProjectionMatrix();
          lensCam.position.set(at[0], at[1], at[2]); lensCam.quaternion.set(q[0], q[1], q[2], q[3]); lensCam.scale.set(1, 1, 1);
          lensCam.updateMatrix(); lensCam.updateMatrixWorld(true);
          rnd.xr.enabled = false; rnd.info.autoReset = true;
          const one = new Uint8Array(4);
          const draw = (shadows) => {
            rnd.shadowMap.autoUpdate = shadows;
            const t = performance.now();
            rnd.setRenderTarget(rt); rnd.clear(); rnd.render(sc, lensCam);
            const calls = rnd.info.render.calls, tris = rnd.info.render.triangles;
            rnd.readRenderTargetPixels(rt, N >> 1, N >> 1, 1, 1, one);
            return { calls, tris, ms: performance.now() - t };
          };
          const groups = new Map();
          const keyOf = (o) => { let p = o; while (p && !p.name) p = p.parent; const n = p ? p.name : "(no name)"; const parts = n.split("."); return parts[0] === "shop" || parts[0] === "table" || parts[0] === "world" || parts[0] === "room" ? parts.slice(0, 2).join(".") : parts[0]; };
          const shown = (o) => { for (let p = o; p; p = p.parent) if (p.visible === false) return false; return true; };
          sc.traverse((o) => { if ((o.isMesh || o.isSprite || o.isPoints || o.isLine) && shown(o) && o.layers.mask !== 0) { const k = keyOf(o); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(o); } });
          draw(false);
          const whole = draw(false), wholeShadows = draw(true), again = draw(false);
          const all = [...groups.values()].flat();
          const masks = all.map((o) => o.layers.mask);
          const rows = [];
          for (const [k, list] of groups) {
            all.forEach((o) => { o.layers.mask = 0; });
            list.forEach((o) => { o.layers.mask = masks[all.indexOf(o)]; });
            const r = draw(false);
            rows.push({ group: k, shapes: list.length, names: [...new Set(list.map((o) => o.name || "(no name)"))].slice(0, 6), calls: r.calls, tris: r.tris, ms: r.ms });
          }
          all.forEach((o, i) => { o.layers.mask = masks[i]; });
          const last = draw(false);
          rnd.setRenderTarget(keep.target); rnd.xr.enabled = keep.xr; rnd.shadowMap.autoUpdate = keep.auto; rnd.info.autoReset = keep.reset;
          rt.dispose();
          out.lens = { at, q, whole, wholeShadows, again, last, rows };
        } };
        await v.still("eyes", T / PER + 1);
      } else out.notes.push("no camera thing in the room: no lens draw");
      scene.onBeforeRender = was;
      return out;
    }, { script, ticks: TICKS, T, PER, lensAt: [0, 0.01411, 0.02695] });
    const mid = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];
    log(`MEASURED [${tier}, ${((Date.now() - t0) / 1000).toFixed(1)} s] tree ${TREE}, night.later seed 1987, 1360 by 765; notes: ${r.notes.join("; ") || "none"}`);
    for (const d of r.direct) {
      const [a, b] = d.sets;
      log(`PRINT (A) [${tier}] THE SCENE'S OWN DRAW at ${d.name} (frame ${d.frame}, world tick ${d.tick}; ${d.calls} draws, ${d.tris} triangles): ms of 5 after one thrown away, set 1: ${a.map((x) => x.toFixed(2)).join(" ")} (middle ${mid(a).toFixed(2)}, least ${Math.min(...a).toFixed(2)}, greatest ${Math.max(...a).toFixed(2)}, spread ${(Math.max(...a) - Math.min(...a)).toFixed(2)}); set 2: ${b.map((x) => x.toFixed(2)).join(" ")} (middle ${mid(b).toFixed(2)}, least ${Math.min(...b).toFixed(2)}, greatest ${Math.max(...b).toFixed(2)}, spread ${(Math.max(...b) - Math.min(...b)).toFixed(2)}); SET 2's MIDDLE OVER SET 1's GREATEST ${(mid(b) - Math.max(...a)).toFixed(2)} ms; set 2's middle less set 1's middle ${(mid(b) - mid(a)).toFixed(2)} ms`);
    }
    if (r.lens) {
      const L = r.lens;
      log(`PRINT (B) [${tier}] THE LENS'S DRAW, whole, shadows not drawn again: ${L.whole.calls} draws, ${L.whole.tris} triangles, ${L.whole.ms.toFixed(2)} ms; WITH THE SHADOWS DRAWN AGAIN: ${L.wholeShadows.calls} draws, ${L.wholeShadows.tris} triangles, ${L.wholeShadows.ms.toFixed(2)} ms; whole again ${L.again.calls} ${L.again.tris}; whole after the groups ${L.last.calls} ${L.last.tris}`);
      let sc = 0, st = 0;
      for (const g of [...L.rows].sort((x, y) => y.tris - x.tris)) { sc += g.calls; st += g.tris; log(`PRINT (B) [${tier}] the group "${g.group}" alone (${g.shapes} shapes: ${g.names.join(", ")}): ${g.calls} draws, ${g.tris} triangles, ${g.ms.toFixed(2)} ms`); }
      log(`PRINT (B) [${tier}] the groups' sum: ${sc} draws, ${st} triangles (the whole ${L.whole.calls} and ${L.whole.tris})`);
    }
  } finally { await close(); }
}
log("DONE");
