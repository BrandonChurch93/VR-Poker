// SCRATCH READ, NO BAR, NO ROW, NO BUILD (the lead's B5561 (3)(b), 7:16 PM MT, Dec 9, 2026): the bought camera in
// the right hand before the player's eyes, one still on each tier, and the count of the mouth's px in sight.
// The night is night.later, the config's seed, played by the rows written by /tmp/fg/held/zz.heldeye.scratch.test.ts
// (the hands' own scripted take, then the wrist led). The page's own "eyes" still, 1360x765.
// The mouth's px: when the eye's draw of the still has ended, the room is drawn twice more through the same eye
// into a target of the same size, once as it is and once with one flat glowing sheet laid 0.15 mm before the
// mouth's front face (the mouth's own 0.0585 by 0.002 model units at 0, 0.006, 0.0293, a child of the drawn model);
// the px that differ are the px where the mouth is the nearest thing to the eye. The sheet is taken out again.
// Usage: node /tmp/fg/held/heldstill.mjs <asheld|front> [rough,film]. No src line is changed by this tool.
import { writeFileSync, appendFileSync, readFileSync } from "node:fs";
import { execSync } from "node:child_process";
import { openPage } from "/home/user/workspace/VR-Poker/tools/lib/page.mjs";
import { config } from "/home/user/workspace/VR-Poker/tools/lib/paths.mjs";
const cfg = config();
const NAME = process.argv[2];
const SIZE = { width: 1360, height: 765 };
const PER = cfg.clock.tickHz / cfg.clock.captureFps;
const OUT = "/dev/shm/gp/held";
const take = JSON.parse(readFileSync(`${OUT}/rows.${NAME}.json`, "utf8"));
const STILLS = (take.stills ?? [{ tick: take.still, alpha: "", gamma: "" }]).map((x) => ({ ...x, tick: x.tick - (x.tick % PER) }));
const ONLY = process.argv[4] ? process.argv[4].split(",").map(Number) : null;
const PICK = ONLY ? STILLS.filter((_, i) => ONLY.includes(i)) : STILLS;
const head = execSync("git -C /home/user/workspace/VR-Poker rev-parse HEAD").toString().trim();
const dirty = execSync("git -C /home/user/workspace/VR-Poker status --short").toString().trim().split("\n").filter(Boolean).length;
const log = (s) => { console.log(s); appendFileSync(`${OUT}/heldstill.txt`, s + "\n"); };
for (const tier of (process.argv[3] ?? "rough,film").split(",")) {
  const t0 = Date.now();
  const { page, close } = await openPage({ ...SIZE, tier, seed: cfg.seed, query: { preset: "night.later" } });
  try {
    const r = await page.evaluate(async ({ script, ticks, frames, seed, id }) => {
      const w = window, v = w.vrPoker; let out = { notes: [] }; const outs = [];
      const made = await v.makeTake({ preset: "night.later", seed, script, ticks });
      await v.loadTake(made.text);
      let scene = w.vrPokerWorld.lights.group;
      while (scene.parent) scene = scene.parent;
      const wasAfter = scene.onAfterRender;
      let done = false, busy = false;
      scene.onAfterRender = function (...a) {
        const ret = wasAfter.apply(this, a);
        const r = a[0], sc = a[1], eye = a[2];
        const bound = r.getRenderTarget();
        if (busy || String(bound?.texture?.name ?? "").startsWith("shop.print.picture.")) return ret;
        if (done || sc.overrideMaterial || !bound) return ret;
        let model = null, plain = null;
        sc.traverse((o) => {
          if (o.userData && o.userData.kind === "camera" && o.userData.thingId === id) model = o;
          if (!plain && o.isMesh && o.type === "Mesh" && o.material && !Array.isArray(o.material) && o.material.isMeshStandardMaterial && o.geometry && o.geometry.attributes.position) plain = o;
        });
        if (!model || !plain) { out.notes.push(`no model (${Boolean(model)}) or no plain shape (${Boolean(plain)})`); done = true; return ret; }
        done = true; busy = true;
        const info = r.info;
        const keep = { xr: r.xr.enabled, shadows: r.shadowMap.autoUpdate, reset: info.autoReset, calls: info.render.calls, triangles: info.render.triangles, points: info.render.points, lines: info.render.lines };
        let sheet = null, target = null;
        try {
          const W = bound.width, H = bound.height;
          target = new bound.constructor(W, H, { colorSpace: "srgb" });
          const G = plain.geometry.constructor;
          const geo = new G();
          for (const k of Object.keys(geo.attributes)) geo.deleteAttribute(k);
          geo.setIndex(null);
          const A = plain.geometry.attributes.position.constructor;
          const hx = 0.0585 / 2, y0 = 0.006 - 0.001, y1 = 0.006 + 0.001, z = 0.0293 + 0.0001;
          geo.setAttribute("position", new A(new Float32Array([-hx, y0, z, hx, y0, z, hx, y1, z, -hx, y0, z, hx, y1, z, -hx, y1, z]), 3));
          geo.setAttribute("normal", new A(new Float32Array([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1]), 3));
          geo.setAttribute("uv", new A(new Float32Array(12), 2));
          geo.computeBoundingSphere();
          const mat = plain.material.clone();
          for (const k of ["map", "normalMap", "roughnessMap", "metalnessMap", "aoMap", "emissiveMap", "alphaMap", "envMap", "lightMap", "bumpMap", "displacementMap"]) if (k in mat) mat[k] = null;
          mat.color.setRGB(0, 0, 0); mat.emissive.setRGB(1, 0, 1); mat.emissiveIntensity = 4; mat.vertexColors = false; mat.transparent = false; mat.opacity = 1; mat.side = 2; mat.depthTest = true; mat.depthWrite = true; mat.needsUpdate = true;
          sheet = new plain.constructor(geo, mat);
          sheet.name = "scratch.mouth.sheet"; sheet.frustumCulled = false; sheet.castShadow = false; sheet.receiveShadow = false; sheet.layers.mask = eye.layers.mask;
          r.xr.enabled = false; r.shadowMap.autoUpdate = false; info.autoReset = true;
          const draw = () => {
            r.setRenderTarget(target); r.clear(); r.render(sc, eye);
            const px = new Uint8Array(W * H * 4);
            r.readRenderTargetPixels(target, 0, 0, W, H, px);
            return px;
          };
          const plainPx = draw(), again = draw();
          let same = 0; for (let i = 0; i < plainPx.length; i += 4) if (plainPx[i] !== again[i] || plainPx[i + 1] !== again[i + 1] || plainPx[i + 2] !== again[i + 2]) same++;
          model.add(sheet); sheet.updateMatrixWorld(true);
          const withPx = draw();
          model.remove(sheet);
          const mask = [];
          for (let i = 0, n = 0; i < plainPx.length; i += 4, n++) if (plainPx[i] !== withPx[i] || plainPx[i + 1] !== withPx[i + 1] || plainPx[i + 2] !== withPx[i + 2]) { const x = n % W, yy = H - 1 - Math.floor(n / W); mask.push(x, yy); }
          // Where the sheet's four corners and the model's middle fall in the eye's picture, and how the front lies to the eye.
          const e = model.matrixWorld.elements;
          const at = (x, y, zz) => [e[0] * x + e[4] * y + e[8] * zz + e[12], e[1] * x + e[5] * y + e[9] * zz + e[13], e[2] * x + e[6] * y + e[10] * zz + e[14]];
          const m = eye.projectionMatrix.clone().multiply(eye.matrixWorldInverse).elements;
          const proj = (p) => { const ww = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]; return [((m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]) / ww * 0.5 + 0.5) * W, (1 - ((m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]) / ww * 0.5 + 0.5)) * H, ww]; };
          const mid = at(0, 0.006, z), ep = eye.matrixWorld.elements;
          const nz = [e[8], e[9], e[10]], nl = Math.hypot(nz[0], nz[1], nz[2]) || 1;
          const toEye = [ep[12] - mid[0], ep[13] - mid[1], ep[14] - mid[2]], tl = Math.hypot(toEye[0], toEye[1], toEye[2]) || 1;
          out.W = W; out.H = H; out.mask = mask; out.again = same;
          out.corners = [[-hx, y0], [hx, y0], [hx, y1], [-hx, y1]].map(([x, y]) => proj(at(x, y, z)).map((c) => Math.round(c * 10) / 10));
          out.mouthAt = mid.map((c) => Math.round(c * 10000) / 10000);
          out.eyeAt = [ep[12], ep[13], ep[14]].map((c) => Math.round(c * 10000) / 10000);
          out.mm = Math.round(tl * 1000);
          out.frontDeg = Math.round(Math.acos(Math.max(-1, Math.min(1, (nz[0] * toEye[0] + nz[1] * toEye[1] + nz[2] * toEye[2]) / nl / tl))) * 1800 / Math.PI) / 10;
          out.scale = Math.round(Math.hypot(e[0], e[1], e[2]) * 10000) / 10000;
          const colours = [];
          model.traverse((o) => { if (o.isMesh) for (const mm of Array.isArray(o.material) ? o.material : [o.material]) colours.push(`${o.visible ? "" : "(hidden) "}${mm.type} #${mm.color ? mm.color.getHexString() : "none"}${mm.vertexColors ? " +corner colours" : ""}`); });
          out.shapes = colours;
          geo.dispose(); mat.dispose();
        } catch (err) {
          out.notes.push(`threw: ${String(err && err.stack ? err.stack : err)}`);
          if (sheet && sheet.parent) sheet.parent.remove(sheet);
        } finally {
          if (target) target.dispose();
          r.xr.enabled = keep.xr; r.shadowMap.autoUpdate = keep.shadows; r.setRenderTarget(bound); info.autoReset = keep.reset;
          info.render.calls = keep.calls; info.render.triangles = keep.triangles; info.render.points = keep.points; info.render.lines = keep.lines;
          busy = false;
        }
        return ret;
      };
      for (const frame of frames) {
        out = { notes: [] }; done = false;
        const a = await v.still("eyes", frame);
        const world = v.state();
        out.a = a; out.tick = world?.tick ?? null;
        out.holds = world?.hands?.right?.holds ?? null;
        const cam = (world?.things?.list ?? []).find((x) => x && x.id === id);
        out.where = cam ? cam.where : null;
        outs.push(out);
      }
      scene.onAfterRender = wasAfter;
      return outs;
    }, { script: take.rows, ticks: Math.max(...PICK.map((x) => x.tick)) + 4, frames: PICK.map((x) => x.tick / PER), seed: cfg.seed, id: take.thing });
    const all = r;
    for (let i = 0; i < all.length; i++) {
      const r = all[i]; const TAG = take.stills ? `.a${PICK[i].alpha}g${PICK[i].gamma}` : "";
    const file = `${OUT}/${NAME}.${tier}${TAG}.png`;
    writeFileSync(file, Buffer.from(r.a.split(",")[1], "base64"));
    writeFileSync(`${OUT}/${NAME}.${tier}${TAG}.mask.json`, JSON.stringify({ W: r.W ?? null, H: r.H ?? null, mask: r.mask ?? [] }));
    log(`MEASURED [${NAME}, ${tier}, ${((Date.now() - t0) / 1000).toFixed(1)} s] HEAD ${head}, ${dirty} lines of git status; night.later seed ${cfg.seed}, the take's tick ${PICK[i].tick}${TAG ? `, alpha ${PICK[i].alpha} gamma ${PICK[i].gamma}` : ""} (the world's ${r.tick}); the right hand holds ${r.holds}, the camera's where ${r.where}; notes: ${r.notes.join(" | ") || "none"}; the eye's target ${r.W} by ${r.H}; drawn again ${r.again} px differ; the eye at ${r.eyeAt}, the mouth's middle at ${r.mouthAt}, ${r.mm} mm from the eye, the front ${r.frontDeg} degrees off the line to the eye; the model's scale ${r.scale}; the sheet's corners in the picture ${JSON.stringify(r.corners)}; THE MOUTH'S PX NEAREST THE EYE: ${(r.mask ?? []).length / 2}; the model's shapes: ${(r.shapes ?? []).join("; ")}; ${file}`);
    }
  } finally { await close(); }
}
log(`DONE ${NAME}`);
