// SCRATCH PRINT, NO BAR, NO ROW, NO BUILD (the lead's B5282 (4) and (5), 12:49 PM MT, Dec 9, 2026).
// (4) THE FRAME'S OWN DRAWS AND TRIANGLES, from the seat ("eyes"), on both tiers: a plain frame at rest with
//     nothing bought; a frame at rest with the camera served and lying; the snap's frame; the frame after it.
//     Read from the renderer's own count (renderer.info.render, its reset per render switched off for the still and
//     set back), with the number of times the scene was rendered in the still said beside it (the count holds every
//     pass of the frame, the shadows' and the film's full-screen passes too).
// (5) THE LENS'S DRAW THROUGH THE CAMERA THING'S OWN LENS, which lensread.mjs missed (it hid the camera's own
//     shapes by climbing to a holder of everything: 0 draws on film; and found no glass on rough). Here NOTHING IS
//     HIDDEN (bar P1) and the lens is the thing's p and q with the measured 0.00 14.11 26.95 mm: 45 degrees, near
//     0.05 m, a 512 by 512 8-bit target, made in the scene's onBeforeRender of a still at the snap's frame. Five
//     draws, each timed to after 1 px is read back from the card; the middle of the 5 is the number. The target's px
//     are read once after: mean Lum, px at 0, so that a draw of nothing is seen as one.
// The night is night.later seed 1987; the camera bought on tick 30 and shot on tick 600. No src line is changed.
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
const log = (s) => { console.log(s); appendFileSync(`${OUT}/framecount.${TREE}.txt`, s + "\n"); };
for (const tier of ["rough", "film"]) {
  const t0 = Date.now();
  const { page, close } = await openPage({ ...SIZE, tier, seed: 1987, query: { preset: "night.later" } });
  try {
    const r = await page.evaluate(async ({ script, ticks, T, PER, lensAt }) => {
      const w = window, v = w.vrPoker, out = { notes: [], frames: [] };
      let scene = w.vrPokerWorld.lights.group;
      while (scene.parent) scene = scene.parent;
      let renderer = null, renders = 0, lensJob = null;
      const was = scene.onBeforeRender;
      let busy = false;
      scene.onBeforeRender = function (rnd, sc, camera, ...rest) {
        const ret = was.call(this, rnd, sc, camera, ...rest);
        if (busy) return ret;
        renderer = rnd; renders++;
        if (lensJob && !lensJob.done && camera && camera.isPerspectiveCamera) {
          busy = true;
          try { lensJob.run(rnd, sc, camera); } catch (e) { out.notes.push(`the lens's draw threw: ${String(e && e.message ? e.message : e)}`); } finally { lensJob.done = true; busy = false; }
        }
        return ret;
      };
      const count = async (name, frame) => {
        if (!renderer) await v.still("eyes", frame);
        const info = renderer.info, keep = info.autoReset;
        info.autoReset = false; info.reset(); renders = 0;
        const t = performance.now();
        await v.still("eyes", frame);
        const ms = performance.now() - t;
        const s = v.state();
        out.frames.push({ name, frame, tick: s?.tick ?? null, flashTick: s?.shop?.flashTick ?? null, prints: (s?.shop?.prints ?? []).length, printThings: (s?.things?.list ?? []).filter((x) => x && x.kind === "print" && x.where !== "away").length, calls: info.render.calls, tris: info.render.triangles, renders, ms, textures: info.memory.textures, geometries: info.memory.geometries });
        info.autoReset = keep;
      };
      // A night with nothing bought, at the frame of the snap's tick.
      const plain = await v.makeTake({ preset: "night.later", seed: 1987, script: [], ticks });
      await v.loadTake(plain.text);
      await count("PLAIN, at rest, nothing bought", T / PER);
      const made = await v.makeTake({ preset: "night.later", seed: 1987, script, ticks });
      await v.loadTake(made.text);
      await count("AT REST, the camera served and lying, 20 ticks before the snap", (T - 20) / PER);
      await count("THE SNAP'S FRAME (the sample of the snap's tick)", T / PER);
      await count("THE FRAME AFTER (the snap's tick + 2)", T / PER + 1);
      await count("the second frame after (the snap's tick + 4)", T / PER + 2);
      await count("the snap's tick + 120", (T + 120) / PER);
      await count("the snap's tick + 300 (60 ticks past developed)", (T + 300) / PER);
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
          if (!RT) { out.notes.push("no target's maker was found in the page: no lens draw"); return; }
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
          rnd.xr.enabled = false; rnd.shadowMap.autoUpdate = false; rnd.info.autoReset = true;
          const one = new Uint8Array(4), times = []; let calls = 0, tris = 0;
          for (let k = 0; k < 5; k++) {
            const t = performance.now();
            rnd.setRenderTarget(rt); rnd.clear();
            rnd.render(sc, lensCam);
            calls = rnd.info.render.calls; tris = rnd.info.render.triangles;
            rnd.readRenderTargetPixels(rt, N >> 1, N >> 1, 1, 1, one);
            times.push(performance.now() - t);
          }
          const buf = new Uint8Array(N * N * 4);
          rnd.readRenderTargetPixels(rt, 0, 0, N, N, buf);
          let sum = 0, black = 0, white = 0;
          for (let i = 0; i < N * N; i++) { const a = buf[i * 4], b = buf[i * 4 + 1], c = buf[i * 4 + 2]; if (a + b + c === 0) black++; if (Math.max(a, b, c) === 255) white++; sum += 0.2126 * a + 0.7152 * b + 0.0722 * c; }
          rnd.setRenderTarget(keep.target); rnd.xr.enabled = keep.xr; rnd.shadowMap.autoUpdate = keep.auto; rnd.info.autoReset = keep.reset;
          rt.dispose();
          out.lens = { at, q, times, calls, tris, mean: sum / (N * N), black, white, frameTarget: keep.target ? "a target" : "the canvas", layers: lensCam.layers.mask, eyeLayers: camera.layers.mask };
        } };
        await v.still("eyes", T / PER + 1);
      } else out.notes.push("no camera thing in the room: no lens draw");
      scene.onBeforeRender = was;
      return out;
    }, { script, ticks: TICKS, T, PER, lensAt: [0, 0.01411, 0.02695] });
    log(`MEASURED [${tier}, ${((Date.now() - t0) / 1000).toFixed(1)} s] tree ${TREE}, night.later seed 1987, 1360 by 765, "eyes"; the camera ${r.camera ? `${r.camera.id} ${r.camera.where} at ${r.camera.p.map((x) => x.toFixed(4)).join(" ")} q ${r.camera.q.map((x) => x.toFixed(3)).join(" ")}` : "none"}; notes: ${r.notes.join(" | ") || "none"}`);
    for (const f of r.frames) log(`PRINT (4) [${tier}] ${f.name}: frame ${f.frame}, world tick ${f.tick}, flashTick ${f.flashTick}, rows of prints ${f.prints}, print things in the room ${f.printThings}: DRAWS ${f.calls}, TRIANGLES ${f.tris}, in ${f.renders} renders of the scene (${(f.calls / Math.max(1, f.renders)).toFixed(1)} draws a render); the still ${f.ms.toFixed(0)} ms; textures alive ${f.textures}, geometries ${f.geometries}`);
    if (r.lens) { const sorted = [...r.lens.times].sort((a, b) => a - b); log(`PRINT (5) [${tier}] the lens's draw through the camera thing's own lens, nothing hidden, 512 by 512 8-bit, 45 degrees, near 0.05 m, from ${r.lens.at.map((x) => x.toFixed(4)).join(" ")} q ${r.lens.q.map((x) => x.toFixed(3)).join(" ")}: draws ${r.lens.calls}, triangles ${r.lens.tris}; ms of 5 draws, each to after 1 px read back: ${r.lens.times.map((x) => x.toFixed(2)).join(" ")}; THE MIDDLE ${sorted[2].toFixed(2)} ms; the target's mean Lum ${r.lens.mean.toFixed(2)} of 255, px at 0 ${r.lens.black} of 262144, px with a channel at 255 ${r.lens.white}; the frame is drawn into ${r.lens.frameTarget}; the lens's layers ${r.lens.layers}, the eye's ${r.lens.eyeLayers}`); }
  } finally { await close(); }
}
log("DONE");
