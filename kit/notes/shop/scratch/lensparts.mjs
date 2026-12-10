// SCRATCH READ, NO BAR, NO ROW, NO BUILD (the lead's B5491 (4), 4:47 PM MT, Dec 9, 2026).
// Of the lens's draw on the snap's frame (rough: 43 draws and 105,498 triangles), which shapes lie outside the
// lens's view or cannot show in the print's picture; the sum of the frame without them against budgets.rough.
// How: the snap's frame (tick 602 of night.later seed 1987, the camera bought on tick 30 and shot on tick 600) is
// drawn as a still; when the eye's draw of it has ended, the room is drawn through the camera thing's own lens (the
// test's own lens: 45 degrees, square, near 0.05 m, lensAt 0.00 14.11 26.95 mm, 512 px, the frame's own shadows, the
// print's fields hidden) once whole, then once more for each shape with that shape alone hidden. A shape's draws and
// triangles are the whole draw's less the draw's without it; "cannot show" is 0 px of the 262,144 differing without
// it. Then ONE draw with every such shape hidden together: its px against the whole draw's, and its count.
// "Outside the lens's view" is by the shape's bounding sphere against the lens's six planes.
// No src line is changed. Usage: node /tmp/fg/lensparts.mjs [rough|film]
import { appendFileSync, writeFileSync } from "node:fs";
import { openPage } from "/home/user/workspace/VR-Poker/tools/lib/page.mjs";
import { config } from "/home/user/workspace/VR-Poker/tools/lib/paths.mjs";
const cfg = config();
const tier = process.argv[2] ?? "rough";
const SIZE = { width: 320, height: 180 };
const PER = cfg.clock.tickHz / cfg.clock.captureFps;
const SNAP = `shop.use:${JSON.stringify({ item: "camera", kind: "snap", centerMan: null })}`;
const T = 600;
const script = [{ tick: 30, presses: ["shop.buy:camera"] }, { tick: T, presses: [SNAP] }];
const OUT = `/dev/shm/gp/lensparts.${tier}.txt`;
writeFileSync(OUT, "");
const log = (s) => { console.log(s); appendFileSync(OUT, s + "\n"); };
const t0 = Date.now();
const { page, close } = await openPage({ ...SIZE, tier, seed: cfg.seed, query: { preset: "night.later" } });
try {
  const r = await page.evaluate(async ({ script, ticks, frame, lensAt, seed }) => {
    const w = window, v = w.vrPoker, out = { notes: [], parts: [] };
    const made = await v.makeTake({ preset: "night.later", seed, script, ticks });
    await v.loadTake(made.text);
    let scene = w.vrPokerWorld.lights.group;
    while (scene.parent) scene = scene.parent;
    const wasAfter = scene.onAfterRender;
    let done = false, busy = false, eyeRenders = 0;
    const s0 = () => v.state();
    scene.onAfterRender = function (...a) {
      const ret = wasAfter.apply(this, a);
      const r = a[0], sc = a[1], eye = a[2];
      const bound = r.getRenderTarget();
      if (busy || String(bound?.texture?.name ?? "").startsWith("shop.print.picture.")) return ret;
      eyeRenders++;
      if (done || sc.overrideMaterial || !bound) return ret;
      const world = s0();
      const cam = (world?.things?.list ?? []).find((x) => x && x.kind === "camera" && x.where !== "away");
      if (!cam || !(world?.shop?.prints ?? []).length) return ret;
      done = true; busy = true;
      const info = r.info;
      const keep = { xr: r.xr.enabled, shadows: r.shadowMap.autoUpdate, reset: info.autoReset, calls: info.render.calls, triangles: info.render.triangles, points: info.render.points, lines: info.render.lines };
      try {
        const [x, y, z, ww] = cam.q, [ax, ay, az] = lensAt;
        const tx = 2 * (y * az - z * ay), ty = 2 * (z * ax - x * az), tz = 2 * (x * ay - y * ax);
        const at = [cam.p[0] + ax + ww * tx + (y * tz - z * ty), cam.p[1] + ay + ww * ty + (z * tx - x * tz), cam.p[2] + az + ww * tz + (x * ty - y * tx)];
        const lens = new eye.constructor(45, 1, 0.05, eye.far);
        lens.position.set(at[0], at[1], at[2]);
        lens.quaternion.set(-z, ww, x, -y);
        lens.layers.mask = eye.layers.mask;
        lens.updateProjectionMatrix();
        lens.updateMatrixWorld(true);
        const N = 512;
        const target = new bound.constructor(N, N, { colorSpace: "srgb" });
        const fields = [];
        sc.traverse((o) => { if (typeof o.name === "string" && o.name.startsWith("shop.print.field.") && o.isMesh) fields.push(o); });
        const shown = fields.map((f) => f.visible);
        for (const f of fields) f.visible = false;
        r.xr.enabled = false; r.shadowMap.autoUpdate = false; info.autoReset = true;
        const draw = () => {
          r.setRenderTarget(target); r.clear(); r.render(sc, lens);
          const px = new Uint8Array(N * N * 4);
          r.readRenderTargetPixels(target, 0, 0, N, N, px);
          return { calls: info.render.calls, triangles: info.render.triangles, px };
        };
        const differ = (p, q) => { let n = 0; for (let i = 0; i < p.length; i += 4) if (p[i] !== q[i] || p[i + 1] !== q[i + 1] || p[i + 2] !== q[i + 2]) n++; return n; };
        const whole = draw();
        const again = draw();
        out.whole = { calls: whole.calls, triangles: whole.triangles, againPx: differ(whole.px, again.px), eye: { calls: keep.calls, triangles: keep.triangles, renders: eyeRenders } };
        // The lens's six planes, from projection times view.
        const m = lens.projectionMatrix.clone().multiply(lens.matrixWorldInverse).elements;
        const row = (i) => [m[i], m[4 + i], m[8 + i], m[12 + i]];
        const r0 = row(0), r1 = row(1), r2 = row(2), r3 = row(3);
        const planes = [[0, 1], [0, -1], [1, 1], [1, -1], [2, 1], [2, -1]].map(([k, sgn]) => { const q = [r0, r1, r2][k]; const p = [r3[0] + sgn * q[0], r3[1] + sgn * q[1], r3[2] + sgn * q[2], r3[3] + sgn * q[3]]; const l = Math.hypot(p[0], p[1], p[2]) || 1; return p.map((c) => c / l); });
        const inView = (o) => {
          try {
            if (o.isInstancedMesh) { if (!o.boundingSphere) o.computeBoundingSphere(); }
            const g = o.geometry;
            const bs = o.isInstancedMesh && o.boundingSphere ? o.boundingSphere : (g.boundingSphere ?? (g.computeBoundingSphere(), g.boundingSphere));
            if (!bs) return "no sphere";
            const c = bs.center.clone().applyMatrix4(o.matrixWorld);
            const e = o.matrixWorld.elements;
            const sc2 = Math.max(Math.hypot(e[0], e[1], e[2]), Math.hypot(e[4], e[5], e[6]), Math.hypot(e[8], e[9], e[10]));
            const rad = bs.radius * sc2;
            for (const p of planes) if (p[0] * c.x + p[1] * c.y + p[2] * c.z + p[3] < -rad) return "outside";
            return "in";
          } catch (err) { return `threw ${String(err && err.message ? err.message : err)}`; }
        };
        const cands = [];
        sc.traverse((o) => {
          if (!(o.isMesh || o.isPoints || o.isLine || o.isSprite)) return;
          for (let p = o; p; p = p.parent) if (!p.visible) return;
          if (!o.layers.test(lens.layers)) return;
          cands.push(o);
        });
        out.candidates = cands.length;
        const cannot = [];
        const path = (o) => { const names = []; for (let p = o; p && names.length < 4; p = p.parent) if (p.name) names.push(p.name); return names.join(" < ") || `(no name, ${o.type})`; };
        for (const o of cands) {
          o.visible = false;
          const d = draw();
          o.visible = true;
          const calls = whole.calls - d.calls, triangles = whole.triangles - d.triangles;
          if (calls === 0 && triangles === 0) continue;
          const px = differ(whole.px, d.px);
          const part = { name: path(o), calls, triangles, px, view: inView(o), culled: o.frustumCulled, instanced: Boolean(o.isInstancedMesh), count: o.isInstancedMesh ? o.count : null, transparent: Array.isArray(o.material) ? o.material.some((mm) => mm.transparent) : Boolean(o.material && o.material.transparent) };
          out.parts.push(part);
          if (px === 0) cannot.push(o);
        }
        for (const o of cannot) o.visible = false;
        const rest = draw();
        for (const o of cannot) o.visible = true;
        out.rest = { calls: rest.calls, triangles: rest.triangles, px: differ(whole.px, rest.px), hidden: cannot.length };
        for (const [i, f] of fields.entries()) f.visible = shown[i];
        target.dispose();
        out.fields = fields.length;
      } catch (err) {
        out.notes.push(`threw: ${String(err && err.stack ? err.stack : err)}`);
      } finally {
        r.xr.enabled = keep.xr; r.shadowMap.autoUpdate = keep.shadows; r.setRenderTarget(bound); info.autoReset = keep.reset;
        info.render.calls = keep.calls; info.render.triangles = keep.triangles; info.render.points = keep.points; info.render.lines = keep.lines;
        busy = false;
      }
      return ret;
    };
    // The renderer's count over the eye's draw of the still: its reset per render is the page's own.
    await v.still("eyes", frame);
    scene.onAfterRender = wasAfter;
    const world = v.state();
    out.tick = world?.tick ?? null;
    out.rows = (world?.shop?.prints ?? []).map((p) => `${p.id}@${p.tick}`);
    out.tool = w.vrPokerShop && typeof w.vrPokerShop.printPictures === "function" ? w.vrPokerShop.printPictures() : null;
    out.eyeRenders = eyeRenders;
    return out;
  }, { script, ticks: T + 200, frame: (T + 2) / PER, lensAt: [0, 0.01411, 0.02695], seed: cfg.seed });
  const B = cfg.budgets.rough;
  log(`MEASURED [${tier}, ${((Date.now() - t0) / 1000).toFixed(1)} s] night.later seed ${cfg.seed}, the still of tick ${r.tick}, rows ${r.rows.join(" ")}; the eye's draws of the scene in the still ${r.eyeRenders}; the drawer's own lens's draw: ${r.tool && r.tool.lensCost ? `${r.tool.lensCost.calls} draws and ${r.tool.lensCost.triangles} triangles on ticks ${r.tool.lensTicks.join(" ")}` : "not read"}; notes: ${r.notes.join(" | ") || "none"}`);
  if (r.whole) {
    log(`MEASURED [${tier}] this tool's lens's draw, whole: ${r.whole.calls} draws and ${r.whole.triangles} triangles; drawn again ${r.whole.againPx} px of 262144 differ; ${r.candidates} shapes shown and on the lens's layers, ${r.fields} print's fields hidden; ${r.parts.length} of them are drawn in it`);
    const parts = [...r.parts].sort((a, b) => b.triangles - a.triangles);
    for (const p of parts) log(`PART [${tier}] ${String(p.calls).padStart(2)} draws ${String(p.triangles).padStart(7)} triangles | ${String(p.px).padStart(6)} px differ without it | sphere ${p.view} | frustumCulled ${p.culled}${p.instanced ? ` | instanced x${p.count}` : ""}${p.transparent ? " | see-through" : ""} | ${p.name}`);
    const sum = parts.reduce((a, p) => [a[0] + p.calls, a[1] + p.triangles], [0, 0]);
    const cannot = parts.filter((p) => p.px === 0), outside = parts.filter((p) => p.view === "outside");
    const cs = cannot.reduce((a, p) => [a[0] + p.calls, a[1] + p.triangles], [0, 0]);
    const os = outside.reduce((a, p) => [a[0] + p.calls, a[1] + p.triangles], [0, 0]);
    log(`MEASURED [${tier}] the parts' sum: ${sum[0]} draws and ${sum[1]} triangles (the whole ${r.whole.calls} and ${r.whole.triangles}); outside the lens's view by their sphere: ${outside.length} shapes, ${os[0]} draws and ${os[1]} triangles; 0 px differ without them (each alone): ${cannot.length} shapes, ${cs[0]} draws and ${cs[1]} triangles`);
    log(`MEASURED [${tier}] ONE draw with those ${r.rest.hidden} hidden together: ${r.rest.calls} draws and ${r.rest.triangles} triangles; ${r.rest.px} px of 262144 differ from the whole draw`);
    if (r.tool && r.tool.lensCost) log(`STATED [${tier}] by sums: the eye's draw of the snap's frame is read by the picture's test as 86 draws and 179,484 triangles on rough; with the lens's draw as it is ${86 + r.whole.calls} and ${179484 + r.whole.triangles}; with those shapes left out of the lens's draw ${86 + r.rest.calls} and ${179484 + r.rest.triangles}; budgets.rough ${B.drawCalls} and ${B.triangles}`);
  }
} finally { await close(); }
log("DONE");
