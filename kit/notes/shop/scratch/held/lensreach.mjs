// SCRATCH READ, NO BAR, NO ROW, NO BUILD (written 8:43 PM MT by the clock, Dec 9, 2026). A skinned shape against the lens's view
// WITHOUT three's walk of its corners in the drawn pose and WITHOUT a new number: its bones' places in the frame,
// widened by the shape's own REACH, measured once from the shape itself.
//   The drawn place of a corner v is  sum_i w_i B_i (I_i b v)  (B_i the bone's matrix in the frame, I_i its inverse at
//   rest, b the bind matrix, w_i the corner's weights; in the "attached" bind mode this is the place in the room).
//   With u_i = I_i b v:  n.q + d  <=  max(Wmin M, Wmax M) + G R + d  for a plane (n, d), where M = max_i n.(B_i 0),
//   G = max_i |B_i^T n| (1 for a bone that only turns), R = max_v sum_i w_i |u_i| (the reach), W = sum_i w_i.
//   So the shape lies wholly beyond a plane when that right side is under 0. R, Wmin, Wmax are read ONCE per shape.
// Printed for each skinned shape shown on the snap's frame: the reach, the one measure's ms and the reading's ms on
// THIS machine (a headset's time is UNKNOWN), whether it is outside by the bound, whether it is outside by three's
// own sphere in the drawn pose, and THE TRUTH: every corner in the drawn pose (three's getVertexPosition) against
// the plane the bound named. Usage: node lensreach.mjs <table|held> [rough|film]
import { appendFileSync, readFileSync, writeFileSync } from "node:fs";
import { openPage } from "/home/user/workspace/VR-Poker/tools/lib/page.mjs";
import { config } from "/home/user/workspace/VR-Poker/tools/lib/paths.mjs";
const cfg = config();
const night = process.argv[2] ?? "table", tier = process.argv[3] ?? "rough";
const PER = cfg.clock.tickHz / cfg.clock.captureFps;
const SNAP = `shop.use:${JSON.stringify({ item: "camera", kind: "snap", centerMan: null })}`;
let T, script, ticks;
if (night === "held") { const take = JSON.parse(readFileSync("/dev/shm/gp/held/rows.heldsnap.json", "utf8")); T = take.T; script = take.rows; ticks = take.ticks; }
else { T = 600; script = [{ tick: 30, presses: ["shop.buy:camera"] }, { tick: T, presses: [SNAP] }]; ticks = T + 12; }
const OUT = `/dev/shm/gp/lensreach.${night}.${tier}.txt`;
writeFileSync(OUT, "");
const log = (s) => { console.log(s); appendFileSync(OUT, s + "\n"); };
const t0 = Date.now();
const { page, close } = await openPage({ width: 320, height: 180, tier, seed: cfg.seed, query: { preset: "night.later" } });
try {
  const r = await page.evaluate(async ({ script, ticks, frame, lensAt, seed }) => {
    const w = window, v = w.vrPoker, out = { notes: [], shapes: [] };
    const made = await v.makeTake({ preset: "night.later", seed, script, ticks });
    await v.loadTake(made.text);
    let scene = w.vrPokerWorld.lights.group;
    while (scene.parent) scene = scene.parent;
    const wasAfter = scene.onAfterRender;
    let done = false;
    scene.onAfterRender = function (...a) {
      const ret = wasAfter.apply(this, a);
      const r = a[0], sc = a[1], eye = a[2];
      const bound = r.getRenderTarget();
      if (done || String(bound?.texture?.name ?? "").startsWith("shop.print.picture.") || sc.overrideMaterial || !bound) return ret;
      const world = v.state();
      const cam = (world?.things?.list ?? []).find((x) => x && x.kind === "camera" && x.where !== "away");
      if (!cam || !(world?.shop?.prints ?? []).length) return ret;
      done = true;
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
        // The six planes from projection x inverse(world), as three.js's Frustum reads them (WebGL depth).
        const P = lens.projectionMatrix.elements, V = lens.matrixWorldInverse.elements, m = new Array(16);
        for (let c = 0; c < 4; c++) for (let rr = 0; rr < 4; rr++) { let s = 0; for (let k = 0; k < 4; k++) s += P[k * 4 + rr] * V[c * 4 + k]; m[c * 4 + rr] = s; }
        const row = (i) => [m[i], m[4 + i], m[8 + i], m[12 + i]];
        const r3 = row(3), planes = [];
        const add = (p) => { const l = Math.hypot(p[0], p[1], p[2]); planes.push([p[0] / l, p[1] / l, p[2] / l, p[3] / l]); };
        for (const [i, sgn] of [[0, -1], [0, 1], [1, 1], [1, -1], [2, -1], [2, 1]]) { const ri = row(i); add([r3[0] + sgn * ri[0], r3[1] + sgn * ri[1], r3[2] + sgn * ri[2], r3[3] + sgn * ri[3]]); }
        const NAMES = ["right", "left", "bottom", "top", "far", "near"];
        const shown = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
        const meshes = [];
        sc.traverse((o) => { if (o.isSkinnedMesh && shown(o) && o.layers.test(lens.layers)) meshes.push(o); });
        const name = (o) => { const n = []; for (let p = o; p && n.length < 4; p = p.parent) n.push(p.name || p.type); return n.join(" < "); };
        const mul = (e, p) => [e[0] * p[0] + e[4] * p[1] + e[8] * p[2] + e[12], e[1] * p[0] + e[5] * p[1] + e[9] * p[2] + e[13], e[2] * p[0] + e[6] * p[1] + e[10] * p[2] + e[14]];
        for (const o of meshes) {
          const g = o.geometry, pos = g.attributes.position, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, sk = o.skeleton;
          const one = { name: name(o), corners: pos.count, bones: sk.bones.length, mode: o.bindMode, morphs: Boolean(g.morphAttributes.position), triangles: (g.index ? g.index.count : pos.count) / 3 };
          // ONCE per shape: the reach.
          let t = performance.now();
          let R = 0, Wmin = Infinity, Wmax = -Infinity, negative = 0;
          const b = o.bindMatrix.elements;
          for (let i = 0; i < pos.count; i++) {
            const p = mul(b, [pos.getX(i), pos.getY(i), pos.getZ(i)]);
            let sum = 0, W = 0;
            for (let k = 0; k < 4; k++) {
              const wt = sw.getComponent(i, k);
              if (wt === 0) continue;
              if (wt < 0) negative++;
              const u = mul(sk.boneInverses[si.getComponent(i, k)].elements, p);
              sum += wt * Math.hypot(u[0], u[1], u[2]); W += wt;
            }
            if (sum > R) R = sum;
            if (W < Wmin) Wmin = W;
            if (W > Wmax) Wmax = W;
          }
          one.measureMs = performance.now() - t;
          one.reach = R; one.Wmin = Wmin; one.Wmax = Wmax; one.negative = negative;
          // EACH snap: the bones' places against the six planes.
          t = performance.now();
          let by = -1, worst = Infinity;
          for (let pl = 0; pl < 6; pl++) {
            const n = planes[pl];
            let M = -Infinity, G = 0;
            for (const bone of sk.bones) {
              const e = bone.matrixWorld.elements;
              const d = n[0] * e[12] + n[1] * e[13] + n[2] * e[14];
              if (d > M) M = d;
              const gx = e[0] * n[0] + e[1] * n[1] + e[2] * n[2], gy = e[4] * n[0] + e[5] * n[1] + e[6] * n[2], gz = e[8] * n[0] + e[9] * n[1] + e[10] * n[2];
              const gl = Math.hypot(gx, gy, gz);
              if (gl > G) G = gl;
            }
            const most = Math.max(Wmin * M, Wmax * M) + G * R + n[3];
            if (most < worst) { worst = most; by = pl; }
          }
          one.readMs = performance.now() - t;
          one.outside = worst < 0 && negative === 0; one.by = NAMES[by]; one.mostM = worst;
          // Three's own sphere in the drawn pose (what the first build read), its former sphere put back.
          const was = o.boundingSphere ? o.boundingSphere.clone() : null, wasRef = o.boundingSphere;
          t = performance.now();
          o.computeBoundingSphere();
          one.walkMs = performance.now() - t;
          const c = mul(o.matrixWorld.elements, [o.boundingSphere.center.x, o.boundingSphere.center.y, o.boundingSphere.center.z]);
          const e = o.matrixWorld.elements, sc3 = Math.max(Math.hypot(e[0], e[1], e[2]), Math.hypot(e[4], e[5], e[6]), Math.hypot(e[8], e[9], e[10]));
          const rad = o.boundingSphere.radius * sc3;
          one.sphereOutside = planes.some((n) => n[0] * c[0] + n[1] * c[1] + n[2] * c[2] + n[3] < -rad);
          if (wasRef) { wasRef.copy(was); o.boundingSphere = wasRef; } else o.boundingSphere = null;
          // THE TRUTH: every corner in the drawn pose against the plane the bound named, and against all six.
          const tmp = o.boundingSphere ? o.boundingSphere.center.clone() : new (o.position.constructor)();
          let truthMost = -Infinity, anyIn = false;
          const mins = [Infinity, Infinity, Infinity, Infinity, Infinity, Infinity].map(() => -Infinity);
          for (let i = 0; i < pos.count; i++) {
            o.getVertexPosition(i, tmp);
            const q = mul(o.matrixWorld.elements, [tmp.x, tmp.y, tmp.z]);
            let inAll = true;
            for (let pl = 0; pl < 6; pl++) { const n = planes[pl]; const d = n[0] * q[0] + n[1] * q[1] + n[2] * q[2] + n[3]; if (d > mins[pl]) mins[pl] = d; if (d < 0) inAll = false; }
            if (inAll) anyIn = true;
          }
          truthMost = mins[by];
          one.truthMostM = truthMost; one.truthOutsideByAPlane = mins.some((d) => d < 0); one.anyCornerInside = anyIn;
          one.sound = !one.outside || truthMost < 0;
          one.slackM = worst - truthMost;
          out.shapes.push(one);
        }
      } catch (err) { out.notes.push(`threw: ${String(err && err.stack ? err.stack : err)}`); }
      return ret;
    };
    try { await v.still("eyes", frame); } finally { if (scene.onAfterRender !== wasAfter) scene.onAfterRender = wasAfter; }
    out.tick = v.state()?.tick ?? null;
    return out;
  }, { script, ticks, frame: (T + 2) / PER, lensAt: cfg.shop.cameraLensM, seed: cfg.seed });
  log(`MEASURED [${night}, ${tier}, ${((Date.now() - t0) / 1000).toFixed(1)} s] night.later seed ${cfg.seed}, the still of tick ${r.tick}; ${r.shapes.length} skinned shapes shown and on the lens's layers; the lens at ${JSON.stringify(cfg.shop.cameraLensM)}; notes: ${r.notes.join(" | ") || "none"}`);
  const mm = (x) => (x * 1000).toFixed(1);
  for (const s of r.shapes) log(`SHAPE ${String(s.triangles).padStart(6)} triangles | ${s.outside ? "OUTSIDE by the bones and the reach" : "not outside by the bones and the reach"} (${s.by} plane, its farthest ${mm(s.mostM)} mm ${s.mostM < 0 ? "beyond" : "inside"}) | TRUTH: its farthest corner ${mm(s.truthMostM)} mm ${s.truthMostM < 0 ? "beyond" : "inside"} that plane, ${s.truthOutsideByAPlane ? "wholly beyond a plane" : "beyond no one plane"}, ${s.anyCornerInside ? "a corner inside the view" : "no corner inside the view"}; the bound ${s.sound ? "SOUND" : "UNSOUND"}, slack ${mm(s.slackM)} mm | three's sphere in the drawn pose: ${s.sphereOutside ? "outside" : "in"} | reach ${mm(s.reach)} mm, weights' sum ${s.Wmin.toFixed(6)} to ${s.Wmax.toFixed(6)}, ${s.negative} under 0 | ${s.corners} corners, ${s.bones} bones, ${s.mode}${s.morphs ? ", MORPHS" : ""} | the measure once ${s.measureMs.toFixed(2)} ms, the reading ${s.readMs.toFixed(2)} ms, three's walk ${s.walkMs.toFixed(2)} ms HERE | ${s.name}`);
  const sum = (f) => r.shapes.reduce((a, s) => a + f(s), 0);
  const outs = r.shapes.filter((s) => s.outside), walks = r.shapes.filter((s) => s.sphereOutside);
  log(`MEASURED [${night}, ${tier}] outside by the bones and the reach: ${outs.length} shapes and ${sum((s) => (s.outside ? s.triangles : 0))} triangles; outside by three's sphere in the drawn pose: ${walks.length} shapes and ${sum((s) => (s.sphereOutside ? s.triangles : 0))} triangles; unsound: ${r.shapes.filter((s) => !s.sound).length}; ON THIS MACHINE (a headset's time is UNKNOWN): the measure once for all ${sum((s) => s.measureMs).toFixed(2)} ms, the reading for all ${sum((s) => s.readMs).toFixed(2)} ms, three's walk for all ${sum((s) => s.walkMs).toFixed(2)} ms`);
} finally { await close(); }
log("DONE");
