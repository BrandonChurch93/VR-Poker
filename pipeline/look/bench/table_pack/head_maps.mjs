// B2379 (3): does one man's head, drawn into another man's top light's shadow map, change a px of the picture?
// One page, one take, stills of the same view compared in the page; only numbers leave it and no picture is
// written. States: (A) as it is; then, for each light named, the man's head left out of that light's map alone;
// then left out of all the lights named; then (A) again. "Left out" is done as the far table's caster does it:
// in the head's own onBeforeShadow the geometry's draw range is set past its end when the shadow camera is that
// light's, and put back in onAfterShadow, so three leaves before the draw. Nothing else is set.
// For each state against A: the px that differ, the largest step of 255 on a channel, the clumps (px touching,
// corners too) with their boxes, and for each clump of 10 px or more what lies under its strongest px: in which
// man's head's box it is, and a ray from the still's camera against the three men's shapes (the nearest hit; the
// room and the table are not in the ray).
// --sizes: no still; one frame is drawn, then each man's head's box and culling sphere in metres, the largest
// moves of its shapes (morph targets), and whether the sphere three culls by, and the sphere of the head's own
// points with no shape on, touch each casting light's shadow camera's view.
// --scan N: no still; every Nth frame's place of the man's head (its box's middle, room space), so a frame at
// rest and a frame where he leans to the table are found by numbers.
//   node <this> [--man sal] [--lights world.light.man-top-vince,world.light.man-top-donnie] [--tier film]
//               [--preset hand.whole] [--frames 960,1200] [--size 1280x720] [--view room.v1] [--scan 30 [--scan-from 0] [--scan-to 99999]] --out file.json
import { resolve } from "node:path";
import { writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { createHash } from "node:crypto";
const root = process.cwd();
const lib = (f) => import(pathToFileURL(resolve(root, "tools/lib", f)).href);
const { args, openPage } = await lib("page.mjs");
const { config } = await lib("paths.mjs");
const a = args();
const cfg = config();
const tier = a.flag("tier", "film");
const [width, height] = a.flag("size", "1280x720").split("x").map(Number);
const preset = a.flag("preset", "hand.whole");
const view = a.flag("view", "room.v1");
const frames = a.flag("frames", "960").split(",").map(Number);
const man = a.flag("man", "sal");
const lights = a.flag("lights", "world.light.man-top-vince,world.light.man-top-donnie").split(",");
const scan = Number(a.flag("scan", "0"));
const sizes = a.has ? a.has("sizes") : process.argv.includes("--sizes");
const scanFrom = Number(a.flag("scan-from", "0")), scanTo = Number(a.flag("scan-to", "1e9"));
const seed = Number(a.flag("seed", String(cfg.seed)));
const out = resolve(a.flag("out", "out/work/head_maps.json"));
const { page, close } = await openPage({ width, height, tier, seed, query: { preset } });
try {
  const t0 = Date.now();
  const got = await page.evaluate(async ({ seed, PRESET, view, frames, man, lights, scan, scanFrom, scanTo, sizes }) => {
    const v = window.vrPoker;
    if (v.ready) await v.ready;
    const t = await v.makeTake({ preset: PRESET, seed });
    await v.loadTake(t.text);
    let scene = window.vrPokerWorld.lights.group;
    while (scene.parent) scene = scene.parent;
    const path = (o) => { const p = []; for (let q = o; q && q !== scene; q = q.parent) p.unshift(q.name || q.type); return p.join("/"); };
    const MEN = ["sal", "vince", "donnie"];
    const manOf = (o) => MEN.find((m) => path(o).includes(`${m}.built`)) ?? null;
    // Each man's head is the mesh his left eyeball hangs on.
    const headOf = {}, eyesOf = {};
    scene.traverse((o) => {
      if (!o.isMesh || !/^eyeball_[LR]$/.test(o.name)) return;
      const m = manOf(o); if (!m) return;
      (eyesOf[m] ??= []).push(o);
      if (o.name !== "eyeball_L") return;
      if (o.parent?.isMesh) headOf[m] = o.parent;
      else {
        // The eyeball hangs on a group: the head is the group's largest mesh that is no eyeball.
        let best = null;
        o.parent?.traverse((q) => { if (q.isMesh && !/^eyeball_/.test(q.name) && (!best || q.geometry.attributes.position.count > best.geometry.attributes.position.count)) best = q; });
        if (best) headOf[m] = best;
      }
    });
    for (const m of MEN) if (!headOf[m]) return { error: `no head found for ${m}` };
    const head = headOf[man];
    const r3 = (x) => Math.round(x * 1000) / 1000;
    const V = () => head.position.clone();
    const middle = (h) => { if (!h.geometry.boundingBox) h.geometry.computeBoundingBox(); h.updateWorldMatrix(true, false); return h.geometry.boundingBox.getCenter(V()).applyMatrix4(h.matrixWorld); };
    if (sizes) {
      await v.frame(frames[0]);
      const casting = []; scene.traverse((o) => { if (o.isLight && o.castShadow && o.shadow) casting.push(o); });
      const planesOf = (cam) => {
        const e = cam.projectionMatrix.clone().multiply(cam.matrixWorldInverse).elements;
        const raw = [[e[3] - e[0], e[7] - e[4], e[11] - e[8], e[15] - e[12]], [e[3] + e[0], e[7] + e[4], e[11] + e[8], e[15] + e[12]], [e[3] + e[1], e[7] + e[5], e[11] + e[9], e[15] + e[13]], [e[3] - e[1], e[7] - e[5], e[11] - e[9], e[15] - e[13]], [e[3] - e[2], e[7] - e[6], e[11] - e[10], e[15] - e[14]], [e[3] + e[2], e[7] + e[6], e[11] + e[10], e[15] + e[14]]];
        return raw.map((q) => { const L = Math.hypot(q[0], q[1], q[2]); return q.map((n) => n / L); });
      };
      const touches = (planes, c, r) => planes.every((q) => q[0] * c.x + q[1] * c.y + q[2] * c.z + q[3] >= -r);
      const outBy = (planes, c) => r3(Math.max(0, ...planes.map((q) => -(q[0] * c.x + q[1] * c.y + q[2] * c.z + q[3]))));
      const rows = {};
      for (const m of MEN) {
        const h = headOf[m]; const g = h.geometry; h.updateWorldMatrix(true, false);
        const scale = h.matrixWorld.getMaxScaleOnAxis();
        const pos = g.attributes.position;
        // The head's own points with no shape on: their box's middle and the farthest point from it.
        const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
        for (let i = 0; i < pos.count; i++) { const q = [pos.getX(i), pos.getY(i), pos.getZ(i)]; for (let k = 0; k < 3; k++) { if (q[k] < lo[k]) lo[k] = q[k]; if (q[k] > hi[k]) hi[k] = q[k]; } }
        const mid = V().set((lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2); let far2 = 0;
        for (let i = 0; i < pos.count; i++) { const d2 = (pos.getX(i) - mid.x) ** 2 + (pos.getY(i) - mid.y) ** 2 + (pos.getZ(i) - mid.z) ** 2; if (d2 > far2) far2 = d2; }
        const ownCentre = mid.clone().applyMatrix4(h.matrixWorld), ownRadius = Math.sqrt(far2) * scale;
        const hadSphere = g.boundingSphere !== null, hadBox = g.boundingBox !== null;
        if (!g.boundingSphere) g.computeBoundingSphere();
        if (!g.boundingBox) g.computeBoundingBox();
        const culledBy = h.boundingSphere ?? g.boundingSphere;
        const cullCentre = culledBy.center.clone().applyMatrix4(h.matrixWorld), cullRadius = culledBy.radius * scale;
        const size = g.boundingBox.getSize(V());
        const names = Object.keys(h.morphTargetDictionary ?? {}); const moves = [];
        (g.morphAttributes?.position ?? []).forEach((at, i) => {
          let L = 0, n = 0; for (let k = 0; k < at.count; k++) { const d = Math.hypot(at.getX(k), at.getY(k), at.getZ(k)); if (d > L) L = d; if (d > 0.05 / scale) n++; }
          moves.push({ shape: names.find((nm) => h.morphTargetDictionary[nm] === i) ?? String(i), largestMoveMetres: r3(L * scale), pointsMovedOver5cm: n });
        });
        moves.sort((p, q) => q.largestMoveMetres - p.largestMoveMetres);
        rows[m] = {
          head: path(h), skinned: !!h.isSkinnedMesh, frustumCulled: h.frustumCulled, castShadow: h.castShadow, points: pos.count, worldScale: r3(scale),
          sphereThreeCullsBy: { on: h.boundingSphere ? "the mesh" : "the geometry", wasThereBeforeThisReading: h.boundingSphere ? true : hadSphere, radiusMetres: r3(cullRadius), centre: [r3(cullCentre.x), r3(cullCentre.y), r3(cullCentre.z)] },
          boxOfTheGeometryMetres: { wasThereBeforeThisReading: hadBox, size: [r3(size.x * scale), r3(size.y * scale), r3(size.z * scale)] },
          ownPointsNoShapeOn: { sizeMetres: [r3((hi[0] - lo[0]) * scale), r3((hi[1] - lo[1]) * scale), r3((hi[2] - lo[2]) * scale)], radiusMetres: r3(ownRadius), centre: [r3(ownCentre.x), r3(ownCentre.y), r3(ownCentre.z)] },
          morphTargetsRelative: g.morphTargetsRelative, shapes: moves.length, shapesByLargestMove: moves.slice(0, 8), shapesMovingAPointOver5cm: moves.filter((q) => q.largestMoveMetres > 0.05).length,
          lights: Object.fromEntries(casting.map((l) => { const pl = planesOf(l.shadow.camera); return [l.name || l.type, { culledSphereTouchesItsView: touches(pl, cullCentre, cullRadius), ownPointsSphereTouchesItsView: touches(pl, ownCentre, ownRadius), ownCentreOutsideItsViewByMetres: outBy(pl, ownCentre) }]; })),
        };
      }
      return { frames: v.info().take.frames, sizes: rows, lights: casting.map((l) => ({ name: l.name || l.type, type: l.type, shadowCamera: l.shadow.camera.type, fov: l.shadow.camera.fov ?? null, near: r3(l.shadow.camera.near), far: r3(l.shadow.camera.far), mapPx: [l.shadow.mapSize.width, l.shadow.mapSize.height] })), byFrame: [] };
    }
    if (scan > 0) {
      const n = v.info().take.frames; const rows = [];
      rows.push({ heads: Object.fromEntries(MEN.map((m) => [m, path(headOf[m])])) });
      for (let f = scanFrom; f < Math.min(n, scanTo); f += scan) { await v.frame(f); const p = middle(head); rows.push({ frame: f, head: [r3(p.x), r3(p.y), r3(p.z)], fromTableMiddle: r3(Math.hypot(p.x, p.z)) }); }
      return { frames: n, scan: rows, byFrame: [] };
    }
    let camera = null;
    const sceneBefore = scene.onBeforeRender;
    scene.onBeforeRender = function (...given) { camera = given[2]; return sceneBefore.apply(this, given); };
    const lightNames = new Map();
    const lightOf = (cam) => { if (!lightNames.has(cam)) { let name = "a shadow camera of no light found"; scene.traverse((o) => { if (o.isLight && o.shadow && o.shadow.camera === cam) name = o.name || o.type; }); lightNames.set(cam, name); } return lightNames.get(cam); };
    // The heads' and eyeballs' shadow draws by light (asked; a draw left out is counted apart), and the leaving out.
    let tally = {}, leftOut = {}, leave = new Set();
    const undo = [];
    for (const m of MEN) for (const o of [headOf[m], ...(eyesOf[m] ?? [])]) {
      const hadB = Object.prototype.hasOwnProperty.call(o, "onBeforeShadow"), b0 = o.onBeforeShadow;
      const hadA = Object.prototype.hasOwnProperty.call(o, "onAfterShadow"), a0 = o.onAfterShadow;
      let kept = null;
      o.onBeforeShadow = function (...given) {
        const given0 = b0.apply(this, given);
        const light = lightOf(given[3]); const k = `${light} | ${m} ${o === headOf[m] ? "head" : o.name}`;
        if (o === head && leave.has(light)) {
          const g = o.geometry; kept = [g.drawRange.start, g.drawRange.count];
          g.setDrawRange((g.index ? g.index.count : g.attributes.position.count) + 3, 0);
          leftOut[k] = (leftOut[k] ?? 0) + 1;
        } else tally[k] = (tally[k] ?? 0) + 1;
        return given0;
      };
      o.onAfterShadow = function (...given) {
        if (kept) { o.geometry.setDrawRange(kept[0], kept[1]); kept = null; }
        return a0.apply(this, given);
      };
      undo.push(() => { if (hadB) o.onBeforeShadow = b0; else delete o.onBeforeShadow; if (hadA) o.onAfterShadow = a0; else delete o.onAfterShadow; });
    }
    const pixels = async (url) => {
      const bmp = await createImageBitmap(await (await fetch(url)).blob(), { colorSpaceConversion: "none", premultiplyAlpha: "none" });
      const c = new OffscreenCanvas(bmp.width, bmp.height);
      const g = c.getContext("2d", { willReadFrequently: true });
      g.drawImage(bmp, 0, 0);
      return { w: bmp.width, h: bmp.height, d: g.getImageData(0, 0, bmp.width, bmp.height).data };
    };
    const STATES = [{ name: "A as it is", leave: [] }, ...lights.map((l) => ({ name: `${man}'s head left out of ${l}'s map`, leave: [l] }))];
    if (lights.length > 1) STATES.push({ name: `${man}'s head left out of the maps of all ${lights.length} lights named`, leave: lights });
    STATES.push({ name: "A again", leave: [] });
    const draw = async (S, frame) => {
      leave = new Set(S.leave); tally = {}; leftOut = {};
      const t1 = performance.now();
      const url = v.still(view, frame);
      const stats = v.stats();
      leave = new Set();
      return { name: S.name, url, px: await pixels(url), calls: stats.calls, triangles: stats.triangles, samples: stats.samples, shadowDrawsAsked: tally, shadowDrawsLeftOut: leftOut, ms: Math.round(performance.now() - t1) };
    };
    const byFrame = [];
    for (const frame of frames) {
      const A = await draw(STATES[0], frame);
      const W = A.px.w, H = A.px.h;
      const camPos = V().setFromMatrixPosition(camera.matrixWorld);
      const toPx = (p) => { const q = p.clone().project(camera); return [(q.x * 0.5 + 0.5) * W, (1 - (q.y * 0.5 + 0.5)) * H]; };
      const boxOf = (o) => {
        if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
        const bb = o.geometry.boundingBox; let b = [Infinity, Infinity, -Infinity, -Infinity];
        for (let i = 0; i < 8; i++) { const [x, y] = toPx(V().set(i & 1 ? bb.max.x : bb.min.x, i & 2 ? bb.max.y : bb.min.y, i & 4 ? bb.max.z : bb.min.z).applyMatrix4(o.matrixWorld)); b = [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)]; }
        return b.map((n) => Math.round(n * 10) / 10);
      };
      const headBoxes = Object.fromEntries(MEN.map((m) => [m, boxOf(headOf[m])]));
      const eyePx = Object.fromEntries(MEN.map((m) => [m, (eyesOf[m] ?? []).slice(0, 2).map((o) => toPx(o.geometry.boundingSphere.center.clone().applyMatrix4(o.matrixWorld)))]));
      const menShapes = []; scene.traverse((o) => { if (o.isMesh && o.visible && manOf(o)) menShapes.push(o); });
      const under = (x, y) => {
        const far = V().set(((x + 0.5) / W) * 2 - 1, 1 - ((y + 0.5) / H) * 2, 0.5).unproject(camera);
        const origin = camPos.clone(), direction = far.sub(camPos).normalize();
        const ray = { origin, direction, intersectsSphere: (s) => { const w = s.center.clone().sub(origin); const along = w.dot(direction); const d2 = along < 0 ? w.lengthSq() : w.lengthSq() - along * along; return d2 <= s.radius * s.radius; } };
        const caster = { ray, near: 0, far: Infinity, layers: camera.layers, params: {} };
        const hits = []; const threw = [];
        for (const o of menShapes) { try { o.raycast(caster, hits); } catch (e) { threw.push(`${manOf(o)} ${o.name}: ${String(e).slice(0, 80)}`); } }
        hits.sort((p, q) => p.distance - q.distance);
        const inHeadBox = MEN.filter((m) => x >= headBoxes[m][0] && x <= headBoxes[m][2] && y >= headBoxes[m][1] && y <= headBoxes[m][3]);
        const h = hits[0];
        const who = h ? manOf(h.object) : null;
        let fromEyes = null;
        if (h && who && h.object === headOf[who] && eyePx[who].length === 2) {
          const [e0, e1] = eyePx[who]; const iod = Math.hypot(e0[0] - e1[0], e0[1] - e1[1]);
          fromEyes = [r3((x + 0.5 - (e0[0] + e1[0]) / 2) / iod), r3((y + 0.5 - (e0[1] + e1[1]) / 2) / iod)];
        }
        return { px: [x, y], insideTheHeadBoxOf: inHeadBox, nearestOfTheMen: h ? `${who} ${h.object === headOf[who] ? "head" : h.object.name}` : "none of the men's shapes", metres: h ? r3(h.distance) : null, fromBetweenHisEyeballsInEyeToEye: fromEyes, rayThrewOn: threw };
      };
      const compare = (P, Q) => {
        const step = new Uint8Array(W * H); const sign = new Int16Array(W * H); let all = 0, largest = 0;
        for (let i = 0, k = 0; k < W * H; i += 4, k++) {
          const d = Math.max(Math.abs(P.d[i] - Q.d[i]), Math.abs(P.d[i + 1] - Q.d[i + 1]), Math.abs(P.d[i + 2] - Q.d[i + 2]), Math.abs(P.d[i + 3] - Q.d[i + 3]));
          if (!d) continue; step[k] = d; sign[k] = Q.d[i] + Q.d[i + 1] + Q.d[i + 2] - P.d[i] - P.d[i + 1] - P.d[i + 2]; all++; if (d > largest) largest = d;
        }
        const seen = new Uint8Array(W * H); const clumps = [];
        for (let k = 0; k < W * H; k++) {
          if (!step[k] || seen[k]) continue;
          const stack = [k]; seen[k] = 1; const c = { px: 0, box: [W, H, -1, -1], largestStep: 0, strongest: null, lighterThanA: 0, darkerThanA: 0 };
          while (stack.length) {
            const q = stack.pop(); const x = q % W, y = (q - x) / W;
            c.px++; if (step[q] > c.largestStep) { c.largestStep = step[q]; c.strongest = [x, y]; }
            if (sign[q] > 0) c.lighterThanA++; else if (sign[q] < 0) c.darkerThanA++;
            if (x < c.box[0]) c.box[0] = x; if (y < c.box[1]) c.box[1] = y; if (x > c.box[2]) c.box[2] = x; if (y > c.box[3]) c.box[3] = y;
            for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
              const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
              const n = ny * W + nx; if (step[n] && !seen[n]) { seen[n] = 1; stack.push(n); }
            }
          }
          clumps.push(c);
        }
        clumps.sort((p, q) => q.px - p.px);
        const big = clumps.filter((c) => c.px >= 10);
        for (const c of big.slice(0, 12)) c.under = under(c.strongest[0], c.strongest[1]);
        return { px: all, of: W * H, largestStep: largest, clumps: clumps.length, clumpsOf10OrMore: big.length, largestClumps: clumps.slice(0, 12), sizesOfAll: clumps.slice(0, 60).map((c) => c.px) };
      };
      const states = [{ name: A.name, calls: A.calls, triangles: A.triangles, samples: A.samples, shadowDrawsAsked: A.shadowDrawsAsked, shadowDrawsLeftOut: A.shadowDrawsLeftOut, ms: A.ms, url: A.url }];
      const p = middle(head);
      for (let i = 1; i < STATES.length; i++) {
        const S = await draw(STATES[i], frame);
        states.push({ name: S.name, calls: S.calls, triangles: S.triangles, samples: S.samples, shadowDrawsAsked: S.shadowDrawsAsked, shadowDrawsLeftOut: S.shadowDrawsLeftOut, ms: S.ms, sameBytesAsA: S.url === A.url, againstA: compare(A.px, S.px), url: S.url });
        S.px = null;
      }
      byFrame.push({ frame, size: [W, H], camera: [r3(camPos.x), r3(camPos.y), r3(camPos.z)], head: [r3(p.x), r3(p.y), r3(p.z)], fromTableMiddle: r3(Math.hypot(p.x, p.z)), headBoxesPx: headBoxes, states });
      A.px = null;
    }
    scene.onBeforeRender = sceneBefore;
    for (const u of undo) u();
    return { frames: v.info().take.frames, byFrame };
  }, { seed, PRESET: preset, view, frames, man, lights, scan, scanFrom, scanTo, sizes });
  if (got.error) throw new Error(got.error);
  // The pictures are only summed here, never written.
  for (const f of got.byFrame) for (const s of f.states) { s.sha256 = createHash("sha256").update(Buffer.from(s.url.slice(s.url.indexOf(",") + 1), "base64")).digest("hex"); delete s.url; }
  got.ms = Date.now() - t0;
  got.what = { tier, width, height, preset, view, frames, man, lights, seed, scan, sizes };
  writeFileSync(out, JSON.stringify(got, null, 1));
  if (got.sizes) console.log(JSON.stringify(got.sizes, null, 1));
  if (got.scan) { console.log(JSON.stringify({ takeFrames: got.frames })); for (const r of got.scan) console.log(JSON.stringify(r)); }
  for (const f of got.byFrame) for (const s of f.states) console.log(JSON.stringify({ frame: f.frame, state: s.name, draws: s.calls, px: s.againstA?.px ?? null, largestStep: s.againstA?.largestStep ?? null, clumpsOf10OrMore: s.againstA?.clumpsOf10OrMore ?? null, sameBytesAsA: s.sameBytesAsA ?? null }));
} finally { await close(); }
