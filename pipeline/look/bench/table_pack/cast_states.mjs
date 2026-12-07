// B2336 (2): what a man's eyeballs (and the thing in his mouth) change on a still when they cast. One page, one
// frame, five stills of the same view: (A) as it is, (B) the man's two eyeballs set to cast, (C) the eyeballs and
// the mouth's thing set to cast, (D) a control, his head set to cast nothing, (A again) as it was. The pictures are compared in the page and thrown away: only
// numbers leave it (the pixels that differ and the largest step of 255 on a channel, in each eye's box, in the
// rest of the head's box and in the rest of the picture; the draws; how often each shape went into which light's
// shadow map). `castShadow` is the one thing set, and it is put back.
// With --frames (a list) and --states (letters, the first must be A) the same is read at several frames: E is a
// mirror state, every man's eyeballs set to cast nothing.
// B2352 (3): --line C6.21 makes the take of one line (as tests/faces.vince-laugh-brow.test.ts does: captions off);
// --scan N reads, with no still, every Nth frame of the take: the weights on the man's head and how far his face
// is turned from the camera, so the frame of a laugh's peak is found by numbers. Each still's state carries the
// same reading (`pose`).
//   node <this> [--man vince] [--thing toothpick] [--tier film] [--preset hand.whole] [--frame 960 | --frames 0,480] [--states A,B,C,D,A] [--size 1280x720] [--view room.v1] [--line C6.21] [--seed 1988] [--scan 1 [--scan-to 130]] [--probe "x,y;x,y"] [--crop-aim x,y --crop-dir DIR] --out file.json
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
const frames = a.flag("frames", a.flag("frame", "960")).split(",").map(Number);
const states = a.flag("states", "A,B,C,D,A").split(",");
const man = a.flag("man", "vince");
const thing = a.flag("thing", "toothpick");
const line = a.flag("line", "") || null;
const seed = Number(a.flag("seed", String(cfg.seed)));
const scan = Number(a.flag("scan", "0"));
const scanTo = Number(a.flag("scan-to", "130"));
// --probe "x,y;x,y": after the frame's first still, what lies under those px (a ray from the still's camera
// against the man's meshes that are not skinned: his head, eyeballs and the thing in his mouth, as three's
// Mesh.raycast reads them with their weights on; a skinned part of his body throws and is not read), so a clump of px is
// placed on his face by numbers and no picture.
const probe = (a.flag("probe", "") || "").split(";").filter(Boolean).map((q) => q.split(",").map(Number));
// --crop-aim x,y (with --crop-dir DIR, [--crop-states A,C,A], [--crop-fov 13.3]): after the frame's first still,
// the same frame from the same place, aimed at what lies under that px, at that upright angle (13.3 degrees is
// 6x, B1821 (2)), once in each state. The whole stills are written to DIR for a crop to be cut from them; this
// is the one road by which a picture leaves the tool, and it is taken only on the lead's word (B2375 (3)).
const cropAim = (a.flag("crop-aim", "") || "").split(",").filter(Boolean).map(Number);
const crop = cropAim.length === 2 ? { aimPx: cropAim, states: a.flag("crop-states", "A,C,A").split(","), fov: Number(a.flag("crop-fov", "13.3")) } : null;
const cropDir = crop ? resolve(a.flag("crop-dir", "out/work/cast_crops")) : null;
const out = resolve(a.flag("out", "out/work/cast_states.json"));
const { page, close } = await openPage({ width, height, tier, seed, query: line ? { preset, line } : { preset } });
try {
  const t0 = Date.now();
  const got = await page.evaluate(async ({ seed, PRESET, view, frames, states, man, thing, line, scan, scanTo, probe, crop }) => {
    const v = window.vrPoker;
    if (v.ready) await v.ready;
    const t = await v.makeTake(line ? { preset: PRESET, seed, captions: false, line } : { preset: PRESET, seed });
    await v.loadTake(t.text);
    if (line && v.setCaptions) v.setCaptions(false);
    let scene = window.vrPokerWorld.lights.group;
    while (scene.parent) scene = scene.parent;
    const path = (o) => { const p = []; for (let q = o; q && q !== scene; q = q.parent) p.unshift(q.name || q.type); return p.join("/"); };
    const his = (o) => path(o).includes(`${man}.built`);
    const isEye = (n) => /^eyeball_[LR](_\d+)?$/.test(n);
    const eyes = [], things = [], heads = [], everyEye = [];
    scene.traverse((o) => {
      if (!o.isMesh) return;
      if (isEye(o.name)) everyEye.push(o);
      if (!his(o)) return;
      if (isEye(o.name)) eyes.push(o);
      else if (o.name === thing || o.name.startsWith(`${thing}_`)) things.push(o);
      else if (o.name === "head") heads.push(o);
    });
    if (eyes.length < 2 || heads.length !== 1) return { error: `found ${eyes.length} eyeballs and ${heads.length} heads of ${man}` };
    const watched = [...new Set([...eyes, ...things, ...heads, ...everyEye])];
    const was = new Map(watched.map((o) => [o, o.castShadow]));
    const WHAT = {
      A: { name: "A as it is", on: [], off: [] },
      B: { name: "B the two eyeballs cast", on: eyes, off: [] },
      C: { name: "C the two eyeballs and the mouth's thing cast", on: [...eyes, ...things], off: [] },
      D: { name: "D control: his head casts nothing", on: [], off: heads },
      E: { name: "E mirror: every man's eyeballs cast nothing", on: [], off: everyEye },
    };
    for (const k of states) if (!WHAT[k]) return { error: `no state ${k}` };
    // The view's camera, from the scene's own hook; the shadow draws of the watched shapes, by light.
    let camera = null;
    const sceneBefore = scene.onBeforeRender;
    scene.onBeforeRender = function (...given) { camera = given[2]; return sceneBefore.apply(this, given); };
    let tally = {};
    const lightOf = (cam) => { let name = "a shadow camera of no light found"; scene.traverse((o) => { if (o.isLight && o.shadow && o.shadow.camera === cam) name = o.name || o.type; }); return name; };
    const lightNames = new Map();
    const undo = [];
    for (const o of watched) {
      const had = Object.prototype.hasOwnProperty.call(o, "onBeforeShadow"), s0 = o.onBeforeShadow;
      const who = path(o).split("/")[1] ?? "";
      o.onBeforeShadow = function (...given) {
        if (!lightNames.has(given[3])) lightNames.set(given[3], lightOf(given[3]));
        const k = `${lightNames.get(given[3])} | ${who} ${o.name}`; tally[k] = (tally[k] ?? 0) + 1; return s0.apply(this, given);
      };
      undo.push(() => { if (had) o.onBeforeShadow = s0; else delete o.onBeforeShadow; });
    }
    // The man's face as the page last drew it: the weights on his head's mesh, and the angle, seen from above,
    // between the way from his head's middle to the point between his eyeballs and the way from his head's
    // middle to the camera (0 = his face is turned at the camera).
    const WEIGHTS = ["jawOpen", "mouthSmileLeft", "mouthSmileRight", "eyeSquintLeft", "eyeSquintRight", "cheekSquintLeft", "cheekSquintRight", "browInnerUp", "eyeBlinkLeft", "eyeBlinkRight", "mouthLowerDownLeft", "mouthUpperUpLeft"];
    const r3 = (x) => Math.round(x * 1000) / 1000;
    const pose = () => {
      const h = heads[0]; const w = {};
      if (h.morphTargetDictionary && h.morphTargetInfluences) for (const k of WEIGHTS) { const i = h.morphTargetDictionary[k]; if (typeof i === "number") w[k] = r3(h.morphTargetInfluences[i]); }
      if (!h.geometry.boundingBox) h.geometry.computeBoundingBox();
      h.updateWorldMatrix(true, false);
      const mid = h.geometry.boundingBox.getCenter(h.position.clone()).applyMatrix4(h.matrixWorld);
      const e = eyes.slice(0, 2).map((o) => { o.updateWorldMatrix(true, false); return o.geometry.boundingSphere.center.clone().applyMatrix4(o.matrixWorld); });
      const between = e[0].clone().add(e[1]).multiplyScalar(0.5);
      const cam = camera ? mid.clone().setFromMatrixPosition(camera.matrixWorld) : null;
      const yawOf = (p) => Math.atan2(p.x - mid.x, p.z - mid.z);
      let off = null;
      if (cam) { off = (yawOf(between) - yawOf(cam)) * 180 / Math.PI; off = ((off + 540) % 360) - 180; }
      return { weights: w, faceOffCameraDegrees: off === null ? null : Math.round(off * 100) / 100, camera: cam ? [r3(cam.x), r3(cam.y), r3(cam.z)] : null, tick: typeof v.state === "function" ? (v.state()?.tick ?? null) : null };
    };
    if (scan > 0) {
      const n = v.info().take.frames; const rows = [];
      for (let f = 0; f < Math.min(n, scanTo); f += scan) { await v.frame(f); rows.push({ frame: f, ...pose() }); }
      scene.onBeforeRender = sceneBefore;
      for (const u of undo) u();
      return { frames: n, scan: rows, byFrame: [] };
    }
    const pixels = async (url) => {
      const bmp = await createImageBitmap(await (await fetch(url)).blob(), { colorSpaceConversion: "none", premultiplyAlpha: "none" });
      const c = new OffscreenCanvas(bmp.width, bmp.height);
      const g = c.getContext("2d", { willReadFrequently: true });
      g.drawImage(bmp, 0, 0);
      return { w: bmp.width, h: bmp.height, d: g.getImageData(0, 0, bmp.width, bmp.height).data };
    };
    const draw = async (key, frame) => {
      const { name, on, off } = WHAT[key];
      for (const [o, c] of was) o.castShadow = c;
      for (const o of on) o.castShadow = true;
      for (const o of off) o.castShadow = false;
      tally = {};
      const t1 = performance.now();
      const url = v.still(view, frame);
      const stats = v.stats();
      return { key, name, url, px: await pixels(url), calls: stats.calls, triangles: stats.triangles, samples: stats.samples, shadowDraws: tally, pose: pose(), ms: Math.round(performance.now() - t1) };
    };
    const area = (b) => Math.max(0, b[2] - b[0]) * Math.max(0, b[3] - b[1]);
    const byFrame = [];
    for (const frame of frames) {
      const drawn = [];
      drawn.push(await draw(states[0], frame));
      const A = drawn[0];
      // The boxes, from the view's camera as this frame's first still left it.
      const W = A.px.w, H = A.px.h;
      const toPx = (p) => { const q = p.clone().project(camera); return [(q.x * 0.5 + 0.5) * W, (1 - (q.y * 0.5 + 0.5)) * H, q.z]; };
      const right = heads[0].position.clone().setFromMatrixColumn(camera.matrixWorld, 0).normalize();
      const clip = (b) => [Math.max(0, Math.floor(b[0])), Math.max(0, Math.floor(b[1])), Math.min(W, Math.ceil(b[2])), Math.min(H, Math.ceil(b[3]))];
      const eyeBox = (o) => {
        const s = o.geometry.boundingSphere; const c = s.center.clone().applyMatrix4(o.matrixWorld); const r = s.radius * o.matrixWorld.getMaxScaleOnAxis();
        const [x, y, z] = toPx(c); const [x2] = toPx(c.clone().addScaledVector(right, r)); const rp = Math.abs(x2 - x);
        return { name: o.name, box: clip([x - rp, y - rp, x + rp, y + rp]), centrePx: [Math.round(x * 10) / 10, Math.round(y * 10) / 10], radiusPx: Math.round(rp * 10) / 10, behindOrOff: z > 1 || z < -1 };
      };
      const headBox = (() => {
        const pos = heads[0].geometry.attributes.position; const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
        for (let i = 0; i < pos.count; i++) { const p = [pos.getX(i), pos.getY(i), pos.getZ(i)]; for (let k = 0; k < 3; k++) { if (p[k] < lo[k]) lo[k] = p[k]; if (p[k] > hi[k]) hi[k] = p[k]; } }
        let b = [Infinity, Infinity, -Infinity, -Infinity];
        for (let i = 0; i < 8; i++) { const c = right.clone().set(i & 1 ? hi[0] : lo[0], i & 2 ? hi[1] : lo[1], i & 4 ? hi[2] : lo[2]).applyMatrix4(heads[0].matrixWorld); const [x, y] = toPx(c); b = [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)]; }
        return clip(b);
      })();
      const eyeBoxes = eyes.map(eyeBox);
      const inBox = (b, x, y) => x >= b[0] && x < b[2] && y >= b[1] && y < b[3];
      const compare = (P, Q) => {
        const zones = {}; const zone = (k) => (zones[k] ??= { px: 0, largestStep: 0, sumStep: 0 });
        for (const e of eyeBoxes) zone(`${e.name}'s box`);
        zone("the rest of the head's box"); zone("the rest of the picture");
        let all = 0, largest = 0; const span = [W, H, -1, -1], list = [];
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
          const i = (y * W + x) * 4; const d = Math.max(Math.abs(P.d[i] - Q.d[i]), Math.abs(P.d[i + 1] - Q.d[i + 1]), Math.abs(P.d[i + 2] - Q.d[i + 2]), Math.abs(P.d[i + 3] - Q.d[i + 3]));
          if (!d) continue;
          all++; if (d > largest) largest = d;
          if (x < span[0]) span[0] = x; if (y < span[1]) span[1] = y; if (x > span[2]) span[2] = x; if (y > span[3]) span[3] = y;
          if (list.length < 60) list.push([x, y, d]);
          const hit = eyeBoxes.filter((e) => inBox(e.box, x, y));
          const ks = hit.length ? hit.map((e) => `${e.name}'s box`) : [inBox(headBox, x, y) ? "the rest of the head's box" : "the rest of the picture"];
          for (const k of ks) { const z = zone(k); z.px++; z.sumStep += d; if (d > z.largestStep) z.largestStep = d; }
        }
        for (const z of Object.values(zones)) { z.meanStep = z.px ? Math.round((z.sumStep / z.px) * 100) / 100 : 0; delete z.sumStep; }
        return { wholePicture: { px: all, largestStep: largest, of: W * H }, zones, spanPx: all ? span : null, firstPx: list };
      };
      // What lies under the probed px.
      let probed = null;
      if (probe.length) {
        const V = () => heads[0].position.clone();
        const camPos = V().setFromMatrixPosition(camera.matrixWorld);
        const mine = []; scene.traverse((o) => { if (o.isMesh && his(o) && o.visible) mine.push(o); });
        const REGION = ["mouthPucker", "mouthClose", "mouthFunnel", "jawOpen", "mouthLowerDownLeft", "mouthUpperUpLeft", "mouthSmileLeft", "mouthDimpleLeft", "cheekPuff", "cheekSquintLeft", "noseSneerLeft", "eyeBlinkLeft"];
        const largest = new Map();
        const moved = (m, name, idx) => {
          const i = m.morphTargetDictionary?.[name]; const at = m.geometry.morphAttributes?.position?.[i];
          if (typeof i !== "number" || !at) return null;
          const key = `${m.uuid} ${name}`;
          if (!largest.has(key)) { let L = 0; for (let k = 0; k < at.count; k++) { const d = Math.hypot(at.getX(k), at.getY(k), at.getZ(k)); if (d > L) L = d; } largest.set(key, L); }
          const L = largest.get(key); if (!L) return 0;
          return r3(idx.reduce((sum, k) => sum + Math.hypot(at.getX(k), at.getY(k), at.getZ(k)), 0) / idx.length / L);
        };
        const eyeW = eyes.slice(0, 2).map((o) => o.geometry.boundingSphere.center.clone().applyMatrix4(o.matrixWorld));
        const eyePx = eyeW.map((p) => toPx(p));
        const iodPx = Math.hypot(eyePx[0][0] - eyePx[1][0], eyePx[0][1] - eyePx[1][1]);
        const midPx = [(eyePx[0][0] + eyePx[1][0]) / 2, (eyePx[0][1] + eyePx[1][1]) / 2];
        const boxOf = (o) => {
          if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
          const bb = o.geometry.boundingBox; let b = [Infinity, Infinity, -Infinity, -Infinity];
          for (let i = 0; i < 8; i++) { const [x, y] = toPx(V().set(i & 1 ? bb.max.x : bb.min.x, i & 2 ? bb.max.y : bb.min.y, i & 4 ? bb.max.z : bb.min.z).applyMatrix4(o.matrixWorld)); b = [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)]; }
          return b.map((n) => Math.round(n * 10) / 10);
        };
        probed = {
          eyesPx: eyes.slice(0, 2).map((o, i) => ({ name: o.name, px: [Math.round(eyePx[i][0] * 10) / 10, Math.round(eyePx[i][1] * 10) / 10] })), betweenTheEyesPx: midPx.map((n) => Math.round(n * 10) / 10), eyeToEyePx: Math.round(iodPx * 10) / 10,
          boxesPx: Object.fromEntries(mine.filter((o) => o.name !== "head").map((o) => [`${o.name} (${path(o).split("/").slice(-2, -1)[0]})`, boxOf(o)])),
          px: probe.map(([x, y]) => {
            const far = V().set(((x + 0.5) / W) * 2 - 1, 1 - ((y + 0.5) / H) * 2, 0.5).unproject(camera);
            const ray = { origin: camPos.clone(), direction: far.sub(camPos).normalize() };
            const hits = [];
            const caster = { ray, near: 0, far: Infinity, layers: camera.layers, params: {} };
            for (const m of mine) { try { m.raycast(caster, hits); } catch (e) { hits.push({ distance: Infinity, object: m, error: String(e).slice(0, 120) }); } }
            hits.sort((p, q) => p.distance - q.distance);
            const h = hits[0];
            if (!h || h.error) return { px: [x, y], hit: h ? `raycast threw on ${h.object.name}: ${h.error}` : "none of his meshes" };
            const idx = h.face ? [h.face.a, h.face.b, h.face.c] : [];
            return {
              px: [x, y], hit: h.object.name, under: path(h.object).split("/").slice(-3).join("/"), metres: r3(h.distance), next: hits[1] ? `${hits[1].object.name} ${r3(hits[1].distance - h.distance)} m behind` : null,
              fromBetweenTheEyesInEyeToEye: [r3((x + 0.5 - midPx[0]) / iodPx), r3((y + 0.5 - midPx[1]) / iodPx)],
              movedBy: Object.fromEntries(REGION.map((n) => [n, moved(h.object, n, idx)]).filter(([, v]) => v !== null)),
            };
          }),
        };
      }
      const cmp = {};
      for (let i = 1; i < states.length; i++) {
        const S = await draw(states[i], frame);
        drawn.push(S);
        cmp[`${S.name} against A`] = compare(A.px, S.px);
        S.sameBytesAsA = S.url === A.url;
        if (states[i] === "C") { const B = drawn.find((d) => d.key === "B"); if (B) cmp["C against B"] = compare(B.px, S.px); }
        if (i < states.length - 1) S.px = states[i] === "B" ? S.px : null;
      }
      // The same frame from the same place, aimed at what lies under one px, at another angle, in each state.
      let cropped = null;
      if (crop) {
        const V = () => heads[0].position.clone();
        const camPos = V().setFromMatrixPosition(camera.matrixWorld);
        const [x, y] = crop.aimPx;
        const far = V().set(((x + 0.5) / W) * 2 - 1, 1 - ((y + 0.5) / H) * 2, 0.5).unproject(camera);
        const caster = { ray: { origin: camPos.clone(), direction: far.sub(camPos).normalize() }, near: 0, far: Infinity, layers: camera.layers, params: {} };
        const hits = [];
        // Skinned shapes are left out: their raycast wants a real Ray and this one is a plain pair of vectors.
        scene.traverse((o) => { if (o.isMesh && !o.isSkinnedMesh && his(o) && o.visible) o.raycast(caster, hits); });
        hits.sort((p, q) => p.distance - q.distance);
        if (!hits.length) return { error: `nothing of ${man} lies under px ${x},${y}` };
        const at = hits[0].point;
        const place = [camPos.x, camPos.y, camPos.z], aim = [at.x, at.y, at.z];
        v.setCamera(place, aim, crop.fov);
        const got = [];
        for (const k of crop.states) got.push(await draw(k, frame));
        v.setCamera(null);
        const differ = (P, Q) => {
          let px = 0, largest = 0; const span = [W, H, -1, -1], list = [];
          for (let yy = 0; yy < H; yy++) for (let xx = 0; xx < W; xx++) {
            const i = (yy * W + xx) * 4; const d = Math.max(Math.abs(P.d[i] - Q.d[i]), Math.abs(P.d[i + 1] - Q.d[i + 1]), Math.abs(P.d[i + 2] - Q.d[i + 2]), Math.abs(P.d[i + 3] - Q.d[i + 3]));
            if (!d) continue;
            px++; if (d > largest) largest = d;
            if (xx < span[0]) span[0] = xx; if (yy < span[1]) span[1] = yy; if (xx > span[2]) span[2] = xx; if (yy > span[3]) span[3] = yy;
            if (list.length < 6000) list.push([xx, yy, d, P.d[i] + P.d[i + 1] + P.d[i + 2] - Q.d[i] - Q.d[i + 1] - Q.d[i + 2]]);
          }
          return { px, largestStep: largest, of: W * H, spanPx: px ? span : null, list };
        };
        cropped = {
          place: place.map(r3), aim: aim.map(r3), aimPx: [x, y], hit: hits[0].object.name, fovDegreesUpright: crop.fov,
          stills: got.map((s) => ({ key: s.key, name: s.name, calls: s.calls, triangles: s.triangles, samples: s.samples, ms: s.ms, sameBytesAsFirst: s.url === got[0].url, url: s.url })),
          compare: got.slice(1).map((s) => ({ name: `${s.name} against the first`, ...differ(got[0].px, s.px) })),
        };
        for (const s of got) s.px = null;
      }
      byFrame.push({
        cropped,
        frame, size: [W, H],
        boxes: { eyes: eyeBoxes.map((e) => ({ ...e, areaPx: area(e.box) })), head: { box: headBox, areaPx: area(headBox) } },
        states: drawn.map((s) => ({ name: s.name, calls: s.calls, triangles: s.triangles, samples: s.samples, shadowDraws: s.shadowDraws, pose: s.pose, ms: s.ms, sameBytesAsA: s.sameBytesAsA ?? null })),
        compare: cmp, probed, urls: drawn.map((s) => s.url),
      });
      for (const s of drawn) { s.px = null; s.url = null; }
    }
    scene.onBeforeRender = sceneBefore;
    for (const u of undo) u();
    for (const [o, c] of was) o.castShadow = c;
    return {
      frames: v.info().take.frames,
      shapes: watched.map((o) => ({ path: path(o), castShadowAsItIs: was.get(o), userDataCastShadow: o.userData.castShadow ?? "not set" })),
      byFrame,
    };
  }, { seed, PRESET: preset, view, frames, states, man, thing, line, scan, scanTo, probe, crop });
  if (got.error) throw new Error(got.error);
  // The pictures are only summed here, never written, but for --crop-aim's whole stills (see the top).
  if (cropDir) {
    const { mkdirSync } = await import("node:fs");
    mkdirSync(cropDir, { recursive: true });
    for (const f of got.byFrame) if (f.cropped) f.cropped.stills.forEach((s, i) => {
      const png = Buffer.from(s.url.slice(s.url.indexOf(",") + 1), "base64");
      s.sha256 = createHash("sha256").update(png).digest("hex");
      if (!s.sameBytesAsFirst || i === 0) { s.file = resolve(cropDir, `whole_${f.frame}_${i}_${s.key}.png`); writeFileSync(s.file, png); }
      delete s.url;
    });
  }
  for (const f of got.byFrame) { f.sha256 = f.urls.map((u) => createHash("sha256").update(Buffer.from(u.slice(u.indexOf(",") + 1), "base64")).digest("hex")); delete f.urls; }
  got.ms = Date.now() - t0;
  got.what = { tier, width, height, preset, view, frames, states, man, thing, line, seed, scan };
  writeFileSync(out, JSON.stringify(got, null, 1));
  if (got.scan) console.log(JSON.stringify({ takeFrames: got.frames }));
  for (const r of got.scan ?? []) console.log(JSON.stringify(r));
  for (const f of got.byFrame) console.log(JSON.stringify({ frame: f.frame, states: f.states.map((s) => `${s.name}: ${s.calls} draws`), compare: Object.fromEntries(Object.entries(f.compare).map(([k, c]) => [k, c.wholePicture])) }));
} finally { await close(); }
