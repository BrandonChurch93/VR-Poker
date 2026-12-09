// SCRATCH PRINT, NO BAR, NO ROW, NO BUILD (the reads before the build of kit/notes/shop/PRINT-PICTURE-BARS.md):
// (1) a draw of the room through a lens into a 512 by 512 float target, made by this tool inside the scene's
//     onBeforeRender of a still: the share of px with a channel over 1.0, the greatest, the ms, the draws;
//     through the camera thing's own lens (its +z) and, for the room's bright things, from the eye's own place.
// (2) on the rough tier: is a resting print in the one still shape; the frame's draws with 6 prints at rest.
// (4) the lens's middle in the camera thing's own space, from the drawn model's lens glass (colour 0x16242c).
// The night is night.later seed 1987, the camera bought on tick 30 and shot 7 times (the script of
// tests/shop.printrest.test.ts). No src line is changed. Writes /dev/shm/gp.
import { appendFileSync } from "node:fs";
import { openPage } from "/home/user/workspace/VR-Poker/tools/lib/page.mjs";
import { config } from "/home/user/workspace/VR-Poker/tools/lib/paths.mjs";
const cfg = config();
const TREE = process.argv[2] ?? "tree";
const SIZE = { width: 1360, height: 765 };
const HZ = cfg.clock.tickHz, EVERY = Math.round(cfg.shop.cameraRechargeSeconds * HZ) + 30;
const SNAP = `shop.use:${JSON.stringify({ item: "camera", kind: "snap", centerMan: null })}`;
const script = [{ tick: 30, presses: ["shop.buy:camera"] }];
for (let i = 0; i < 7; i++) script.push({ tick: 600 + i * EVERY, presses: [SNAP] });
const TICKS = 600 + 7 * EVERY + 300;
const FRAME = Math.floor(TICKS / (HZ / cfg.clock.captureFps));
const OUT = "/dev/shm/gp";
const log = (s) => { console.log(s); appendFileSync(`${OUT}/lensread.${TREE}.txt`, s + "\n"); };
for (const tier of ["rough", "film"]) {
  const t0 = Date.now();
  const { page, close } = await openPage({ ...SIZE, tier, seed: 1987, query: { preset: "night.later" } });
  try {
    const r = await page.evaluate(async ({ script, ticks, frame }) => {
      const w = window, v = w.vrPoker, out = { notes: [] };
      const made = await v.makeTake({ preset: "night.later", seed: 1987, script, ticks });
      await v.loadTake(made.text);
      let scene = w.vrPokerWorld.lights.group;
      while (scene.parent) scene = scene.parent;
      // The first still: everything made current; the frame's own draws read in the hook of the next.
      await v.still("eyes", frame);
      const s = v.state();
      const list = (s?.things?.list ?? []).filter((t) => t && t.where !== "away");
      const cam = list.find((t) => t.data?.item === "camera" || t.kind === "camera");
      out.tick = s?.tick ?? null;
      out.camera = cam ? { id: cam.id, kind: cam.kind, where: cam.where, p: [...cam.p], q: Array.isArray(cam.q) ? [...cam.q] : null } : null;
      out.prints = list.filter((t) => t.kind === "print").map((t) => ({ id: t.id, where: t.where, asleep: t.asleep }));
      // (2) the one still shape and the prints' holders.
      const stillShape = scene.getObjectByName("shop.things.still");
      out.stillShape = stillShape ? { visible: stillShape.visible, corners: stillShape.geometry?.getAttribute?.("position")?.count ?? null, drawn: stillShape.geometry?.drawRange?.count ?? null } : null;
      const holders = [];
      scene.traverse((o) => { if (o.userData && "inStillShape" in o.userData) holders.push({ name: o.name, inStill: o.userData.inStillShape, rests: o.userData.restsNow, hasPart: !!o.userData.stillPart, inShadow: o.userData.inShadowShape ?? null }); });
      out.holders = holders;
      // (4) the lens glass of the drawn model.
      const rotInv = (q, p) => { const [x, y, z, ww] = [-q[0], -q[1], -q[2], q[3]]; const tx = 2 * (y * p[2] - z * p[1]), ty = 2 * (z * p[0] - x * p[2]), tz = 2 * (x * p[1] - y * p[0]); return [p[0] + ww * tx + (y * tz - z * ty), p[1] + ww * ty + (z * tx - x * tz), p[2] + ww * tz + (x * ty - y * tx)]; };
      const glass = [];
      scene.traverse((o) => { if (!o.isMesh) return; const ms = Array.isArray(o.material) ? o.material : [o.material]; if (ms.some((m) => m && m.color && m.color.getHex && m.color.getHex() === 0x16242c)) glass.push(o); });
      out.glass = glass.map((o) => {
        o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox; const e = o.matrixWorld.elements;
        const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
        for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) {
          const wp = [e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]];
          const lp = cam && cam.q ? rotInv(cam.q, [wp[0] - cam.p[0], wp[1] - cam.p[1], wp[2] - cam.p[2]]) : wp;
          for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], lp[k]); hi[k] = Math.max(hi[k], lp[k]); }
        }
        let up = o, chain = []; while (up && chain.length < 6) { chain.push(up.name || up.type); up = up.parent; }
        return { lo, hi, chain, corners: o.geometry.getAttribute("position").count };
      });
      // (1) the lens's draws, inside the scene's onBeforeRender of a second still.
      const lensOf = () => {
        if (!cam || !cam.q || out.glass.length === 0) return null;
        const g = out.glass[0]; const mid = [(g.lo[0] + g.hi[0]) / 2, (g.lo[1] + g.hi[1]) / 2, g.hi[2]];
        const q = cam.q, [x, y, z, ww] = q; const p = mid;
        const tx = 2 * (y * p[2] - z * p[1]), ty = 2 * (z * p[0] - x * p[2]), tz = 2 * (x * p[1] - y * p[0]);
        const d = [p[0] + ww * tx + (y * tz - z * ty), p[1] + ww * ty + (z * tx - x * tz), p[2] + ww * tz + (x * ty - y * tx)];
        // the thing's q times a half turn about y: the draw looks down its own -z, the lens looks down the thing's +z.
        const lq = [x * 0 + ww * 0 + y * 0 - z * 1, 0, 0, 0];
        const h = [0, 1, 0, 0]; // half turn about y
        const mul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
        void lq;
        return { at: [cam.p[0] + d[0], cam.p[1] + d[1], cam.p[2] + d[2]], q: mul(q, h), mid };
      };
      const thingLens = lensOf();
      out.thingLens = thingLens;
      const cameraShapes = [];
      if (glass[0]) { let top = glass[0]; while (top.parent && !(top.userData && "inStillShape" in top.userData) && top.parent !== scene) top = top.parent; top.traverse((o) => { if (o.isMesh || o.isSprite || o.isLine || o.isPoints) cameraShapes.push(o); }); out.cameraHolder = { name: top.name, shapes: cameraShapes.length, hasFlag: !!(top.userData && "inStillShape" in top.userData) }; }
      let busy = false, done = false;
      const draws = [];
      const was = scene.onBeforeRender;
      scene.onBeforeRender = function (renderer, sc, camera, ...rest) {
        const ret = was.call(this, renderer, sc, camera, ...rest);
        if (busy || done || !camera || !camera.isPerspectiveCamera) return ret;
        busy = true;
        try {
          out.frameTarget = renderer.getRenderTarget() ? "a target" : "the canvas";
          let RT = renderer.getRenderTarget() ? renderer.getRenderTarget().constructor : null;
          if (!RT) sc.traverse((o) => { if (!RT && o.isLight && o.shadow && o.shadow.map) RT = o.shadow.map.constructor; });
          if (!RT) { out.notes.push("no target's maker was found in the page: no lens draw"); return ret; }
          out.floatExt = !!renderer.extensions.has("EXT_color_buffer_float");
          out.halfExt = !!renderer.extensions.has("EXT_color_buffer_half_float");
          const N = 512;
          const rt = new RT(N, N, { type: 1015, colorSpace: "srgb-linear", depthBuffer: true, generateMipmaps: false, minFilter: 1006, magFilter: 1006 });
          const keep = { target: renderer.getRenderTarget(), xr: renderer.xr.enabled, auto: renderer.shadowMap.autoUpdate, tone: renderer.toneMapping };
          const lensCam = camera.clone();
          lensCam.fov = 45; lensCam.aspect = 1; lensCam.near = 0.05; lensCam.updateProjectionMatrix();
          const lenses = [["from the eye's own place and way, 45 degrees", null]];
          if (thingLens) lenses.unshift(["through the camera thing's lens (its +z), 45 degrees, the camera's own shapes left out", thingLens]);
          for (const [name, lens] of lenses) {
            const masks = [];
            if (lens) {
              lensCam.matrixAutoUpdate = true; lensCam.matrixWorldAutoUpdate = true;
              if (lensCam.parent) lensCam.parent.remove(lensCam);
              lensCam.position.set(lens.at[0], lens.at[1], lens.at[2]); lensCam.quaternion.set(lens.q[0], lens.q[1], lens.q[2], lens.q[3]); lensCam.scale.set(1, 1, 1);
              lensCam.updateMatrix(); lensCam.updateMatrixWorld(true);
              for (const o of cameraShapes) { masks.push([o, o.layers.mask]); o.layers.mask = 0; }
            } else {
              camera.updateMatrixWorld(true);
              lensCam.matrixAutoUpdate = false; lensCam.matrixWorldAutoUpdate = false;
              lensCam.matrix.copy(camera.matrixWorld); lensCam.matrixWorld.copy(camera.matrixWorld); lensCam.matrixWorldInverse.copy(camera.matrixWorld).invert();
            }
            renderer.xr.enabled = false; renderer.shadowMap.autoUpdate = false;
            const times = []; let calls = 0, tris = 0;
            for (let k = 0; k < 5; k++) {
              renderer.setRenderTarget(rt); renderer.clear();
              const t = performance.now();
              renderer.render(sc, lensCam);
              renderer.getContext().finish();
              times.push(performance.now() - t);
              calls = renderer.info.render.calls; tris = renderer.info.render.triangles;
            }
            const buf = new Float32Array(N * N * 4);
            renderer.readRenderTargetPixels(rt, 0, 0, N, N, buf);
            let over = 0, most = 0, sum = 0, black = 0, nan = 0;
            for (let i = 0; i < N * N; i++) { const a = buf[i * 4], b = buf[i * 4 + 1], c = buf[i * 4 + 2]; const m = Math.max(a, b, c); if (!(m === m)) { nan++; continue; } if (m > 1) over++; if (m > most) most = m; if (m <= 0) black++; sum += 0.2126 * a + 0.7152 * b + 0.0722 * c; }
            for (const [o, m] of masks) o.layers.mask = m;
            draws.push({ name, over, most, mean: sum / (N * N), black, nan, times, calls, tris, at: lens ? lens.at : [camera.matrixWorld.elements[12], camera.matrixWorld.elements[13], camera.matrixWorld.elements[14]], tone: renderer.toneMapping });
          }
          renderer.setRenderTarget(keep.target); renderer.xr.enabled = keep.xr; renderer.shadowMap.autoUpdate = keep.auto;
          rt.dispose();
          done = true;
        } catch (e) { out.notes.push(`the lens's draw threw: ${String(e && e.message ? e.message : e)}`); } finally { busy = false; }
        return ret;
      };
      const t1 = performance.now();
      await v.still("eyes", frame);
      out.stillMs = performance.now() - t1;
      scene.onBeforeRender = was;
      out.draws = draws;
      return out;
    }, { script, ticks: TICKS, frame: FRAME });
    const n = (a) => a.map((x) => x.toFixed(4)).join(" ");
    log(`MEASURED [${tier}, ${((Date.now() - t0) / 1000).toFixed(1)} s] tree ${TREE}, night.later seed 1987, frame ${FRAME} (tick ${r.tick}); the camera ${r.camera ? `${r.camera.id} kind ${r.camera.kind} ${r.camera.where} at ${n(r.camera.p)} q ${r.camera.q ? r.camera.q.map((x) => x.toFixed(3)).join(" ") : "none"}` : "not found"}; prints ${r.prints.length} (${r.prints.map((p) => `${p.id} ${p.where}${p.asleep ? " asleep" : ""}`).join(", ")}); the frame is drawn into ${r.frameTarget}; float target ${r.floatExt}, half-float ${r.halfExt}; notes: ${r.notes.join(" | ") || "none"}`);
    log(`PRINT (2) [${tier}] the one still shape: ${r.stillShape ? `there, visible ${r.stillShape.visible}, corners ${r.stillShape.corners}, drawn ${r.stillShape.drawn}` : "not in the scene"}; holders with the flag ${r.holders.length}: ${r.holders.map((h) => `${h.name || "(no name)"} in the still shape ${h.inStill} rests ${h.rests} has a part ${h.hasPart} in the shadow shape ${h.inShadow}`).join("; ")}`);
    log(`PRINT (4) [${tier}] the lens glass (colour 0x16242c) shapes found ${r.glass.length}: ${r.glass.map((g) => `in the thing's own space, mm: x ${(g.lo[0] * 1000).toFixed(2)} to ${(g.hi[0] * 1000).toFixed(2)}, y ${(g.lo[1] * 1000).toFixed(2)} to ${(g.hi[1] * 1000).toFixed(2)}, z ${(g.lo[2] * 1000).toFixed(2)} to ${(g.hi[2] * 1000).toFixed(2)}; corners ${g.corners}; under ${g.chain.join(" < ")}`).join(" || ")}; the camera's holder ${JSON.stringify(r.cameraHolder ?? null)}; the lens taken: ${r.thingLens ? `at ${n(r.thingLens.at)} q ${r.thingLens.q.map((x) => x.toFixed(3)).join(" ")} (the glass's front middle ${r.thingLens.mid.map((x) => (x * 1000).toFixed(2)).join(" ")} mm)` : "none"}`);
    for (const d of r.draws) log(`PRINT (1) [${tier}] the lens's draw ${d.name}, 512 by 512 float, from ${n(d.at)}: px with a channel over 1.0 ${d.over} of 262144 (${(d.over / 262144).toFixed(4)}); the greatest channel ${d.most.toFixed(3)}; mean Lum ${d.mean.toFixed(4)}; px at 0 ${d.black}; not numbers ${d.nan}; draws ${d.calls}, triangles ${d.tris}; ms of 5 draws ${d.times.map((x) => x.toFixed(1)).join(" ")}; the renderer's tone step ${d.tone}`);
    log(`PRINT [${tier}] the still with the lens's draws in it ${r.stillMs.toFixed(0)} ms`);
  } finally { await close(); }
}
log("DONE");
