#!/usr/bin/env node
// mostm_draw.mjs -- the drawer of the ONE start of the lead's B7050 (3); mostm_words.txt. It is mostpx_draw.mjs, letter for letter, but: the
// seat's view alone, another stills' folder, its own name in its first print line, and lines more at the end of block A's read (the head's
// matrix, the camera's place and the world's up in the head mesh's own frame). mostpx_draw.mjs's own head, as it stood:
// mostpx_draw.mjs -- the drawer of the ONE start of the lead's B7028 (2); mostpx_words.txt. It is most12_draw.mjs, letter for letter, with NEW
// TEXT in four marked blocks (A, B, C, D), another stills' folder and its own name in its first print line: after each still the page's own
// px of the inner end's 13 places and of the stick's nearest place to each lip are read and written to px.jsonl. No draw reads them.
// What follows is most12_draw.mjs's own head, as it stood:
// most12_draw.mjs -- the drawer of the ONE start of the lead's B7006 (2); most12_words.txt (pushed before this file existed). It is most_draw.mjs
// (pushed, never run to a still) with new text in four places only: the stills' folder; the cells and the poses are chosen by the words
// MOST12_CELLS and MOST12_POSES that the wrapper gives; the last lines count what those words give and are named R1 to R4. What follows
// is most_draw.mjs's own head, as it stood:
// most_draw.mjs -- the drawer of the ONE start of stills of the lead's B6980 (2); most_draw_words.txt.
// A copy of the export's pipeline/mouth/proofb29f.mjs, kept outside the trees, cut down to what this start draws and with one thing added:
// a BENCH POSE. proofb29f.mjs lays only what the game's own face code lays; this drawer leaves the man idle as proofb29f.mjs leaves him for
// "rest" and, in the page's own draw call, just before the scene that holds the node vince_head is drawn, gives every mesh under vince_head
// that carries named shapes the pose's weight for each of its names (0 for every other name) and puts the node toothpick at
//   the given file's own place of that node + OWN_POSE.Vince.offsetM + sum over the pose of weight x rideM (rideM of the given file's node),
// which is the game's own sum (rideOf in src/faces/names.ts, called by applyFace in src/faces/head.ts). The eyeballs are not turned by it.
// Run with the export as the working folder:  cd /tmp/vh/tip && node /dev/shm/join1/most_draw.mjs
// Four cells in order (film placed, film scratch, rough placed, rough scratch); in each: two control stills at the seat (gameRest: no bench
// pose; benchOfGameRest: the bench lays the weights read from the head at gameRest), then 15 poses at close, then 15 poses at the seat.
// Stills and weights.jsonl go to /dev/shm/join1/most_stills. No file of any tree is written. A still that throws is logged and the drawer
// goes on; three in a row end the cell.
import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { openPage, pngOf } from "/tmp/vh/tip/tools/lib/page.mjs";

const OUT = "/dev/shm/join1/mostm_stills";
const CLONE = "/home/user/workspace/VR-Poker";
const ALL_CELLS = [
  { tier: "film", side: "placed", file: `${CLONE}/public/assets/men/vince-head.film.glb` },
  { tier: "film", side: "scratch", file: "/dev/shm/join1/most/vince-head.film.most.glb" },
  { tier: "rough", side: "placed", file: `${CLONE}/public/assets/men/vince-head.rough.glb` },
  { tier: "rough", side: "scratch", file: "/dev/shm/join1/most/vince-head.rough.most.glb" },
];
const wantCells = (process.env.MOST12_CELLS || "").split(",").filter(Boolean);
if (!wantCells.length) throw new Error("the word MOST12_CELLS is not given");
const CELLS = wantCells.map((t) => { const c = ALL_CELLS.find((x) => `${x.tier}_${x.side}` === t); if (!c) throw new Error(`MOST12_CELLS names no cell of mine: ${t}`); return c; });
const MAN = "Vince";
const SEAT_EYE = [0, 1.25, 0.898];
const CAMS = { close: { from: [0, 1.25, 0.898], aim: [-0.827, 1.26, 0], fov: 13.3 }, seat: { from: [0, 1.25, 0.898], aim: [-0.859, 1.23, 0], fov: 70 } };
const VIEWS = ["seat"];   // mostm_draw.mjs: the seat alone (B7050 (3))
const OFFSET_M = [-0.007636, -0.000299, -0.004902]; // OWN_POSE.Vince.offsetM, src/faces/names.ts of the export
const PEAK_SOUND = { seconds: 4.0, bursts: [[0.1, 3.5]], level30: Array(120).fill(-10) };

// The 15 poses, each named by its source: own00..own10 from the table OWN of rows_cut12.py (lines 25-26) times k/10; rest, scowl, sideEye
// from presets.json "faces"; smile from presets.json "more". Read from the files, not typed here.
const cutText = readFileSync("/dev/shm/join1/rows_cut12.py", "utf8");
const ownAt = /^OWN = (\{[^}]*\})/m.exec(cutText);
if (!ownAt) throw new Error("the table OWN is not found in /dev/shm/join1/rows_cut12.py");
const OWN = JSON.parse(ownAt[1]);
const presets = JSON.parse(readFileSync(`${CLONE}/pipeline/heads/vince/presets.json`, "utf8"));
const POSES = [];
for (let k = 0; k <= 10; k++) { const w = {}; for (const n in OWN) w[n] = (OWN[n] * k) / 10; POSES.push({ name: `own${String(k).padStart(2, "0")}`, source: `OWN of rows_cut12.py x ${k}/10`, w }); }
for (const n of ["rest", "scowl", "sideEye"]) { if (!presets.faces[n]) throw new Error(`presets.json faces holds no ${n}`); POSES.push({ name: n, source: `presets.json faces.${n}`, w: presets.faces[n] }); }
if (!presets.more || !presets.more.smile) throw new Error("presets.json more holds no smile");
POSES.push({ name: "smile", source: "presets.json more.smile", w: presets.more.smile });
if (POSES.length !== 15) throw new Error(`poses: ${POSES.length}, 15 are wanted`);
const wantPoses = (process.env.MOST12_POSES || "").split(",").filter(Boolean);
if (!wantPoses.length) throw new Error("the word MOST12_POSES is not given");
const ALL_POSES = POSES.splice(0, POSES.length);
for (const n of wantPoses) { const p = ALL_POSES.find((x) => x.name === n); if (!p) throw new Error(`MOST12_POSES names no pose of mine: ${n}`); if (POSES.includes(p)) throw new Error(`MOST12_POSES names ${n} twice`); POSES.push(p); }
const WANTED = CELLS.length * (2 + VIEWS.length * POSES.length);

// The given file's own toothpick node: its place and its rideM, from the file's JSON chunk.
const stickOf = (file) => {
  const b = readFileSync(file);
  if (b.readUInt32LE(0) !== 0x46546c67) throw new Error(`${file}: not a GLB`);
  const len = b.readUInt32LE(12);
  if (b.readUInt32LE(16) !== 0x4e4f534a) throw new Error(`${file}: its first chunk is not JSON`);
  const j = JSON.parse(b.subarray(20, 20 + len).toString("utf8"));
  const picks = j.nodes.filter((n) => n.name === "toothpick");
  if (picks.length !== 1) throw new Error(`${file}: nodes named toothpick: ${picks.length}`);
  const t = picks[0].translation || [0, 0, 0];
  const rideM = picks[0].extras && picks[0].extras.rideM;
  if (!rideM) throw new Error(`${file}: the node toothpick carries no extras.rideM`);
  return { body: b, bytes: b.length, place: t, rest: [t[0] + OFFSET_M[0], t[1] + OFFSET_M[1], t[2] + OFFSET_M[2]], rideM };
};
// rideOf of src/faces/names.ts, word for word in its sum.
const rideOf = (rest, rideM, shapes) => {
  let x = rest[0], y = rest[1], z = rest[2];
  for (const name in rideM) {
    const w = shapes[name] ?? 0;
    const m = rideM[name];
    if (w === 0 || !Array.isArray(m) || m.length < 3) continue;
    x += w * m[0]; y += w * m[1]; z += w * m[2];
  }
  return [x, y, z];
};
const mm = (a, b) => 1000 * Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

// ---- NEW TEXT of mostpx_draw.mjs (mostpx_words.txt), block A: the lips' showing skin of the given file, as the test's seatOfTheStick() sorts
// it (tests/faces.head.vince.test.ts): a triangle of the skin (all three points of the part "skin") is of the lower lip's side when each of
// its points moves by jawOpen 0.5 or more of the greatest move, of the upper when each moves less; it SHOWS when none of its points is in
// the node's extras.skinBehindTheLips. Read from the file's own accessors; no number is typed here.
const kindsOf = (file) => {
  const b = readFileSync(file); const len = b.readUInt32LE(12); const j = JSON.parse(b.subarray(20, 20 + len).toString("utf8"));
  const binAt = 20 + len; if (b.readUInt32LE(binAt + 4) !== 0x004e4942) throw new Error(`${file}: its second chunk is not BIN`);
  const bin = b.subarray(binAt + 8, binAt + 8 + b.readUInt32LE(binAt));
  const SIZE = { 5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4 }; const PER = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
  const readView = (view, off, ctype, per, count) => {
    const bv = j.bufferViews[view]; const base = (bv.byteOffset ?? 0) + off; const size = SIZE[ctype]; const step = bv.byteStride || size * per; const out = new Array(count * per);
    for (let i = 0; i < count; i++) for (let k = 0; k < per; k++) { const o = base + i * step + k * size;
      out[i * per + k] = ctype === 5126 ? bin.readFloatLE(o) : ctype === 5125 ? bin.readUInt32LE(o) : ctype === 5123 ? bin.readUInt16LE(o) : ctype === 5122 ? bin.readInt16LE(o) : ctype === 5121 ? bin.readUInt8(o) : bin.readInt8(o); }
    return out;
  };
  const accessor = (index) => {
    const a = j.accessors[index]; const per = PER[a.type] ?? 1;
    const out = a.bufferView !== undefined ? readView(a.bufferView, a.byteOffset ?? 0, a.componentType, per, a.count) : new Array(a.count * per).fill(0);
    if (a.sparse) { const which = readView(a.sparse.indices.bufferView, a.sparse.indices.byteOffset ?? 0, a.sparse.indices.componentType, 1, a.sparse.count);
      const values = readView(a.sparse.values.bufferView, a.sparse.values.byteOffset ?? 0, a.componentType, per, a.sparse.count);
      for (let i = 0; i < which.length; i++) for (let k = 0; k < per; k++) out[which[i] * per + k] = values[i * per + k]; }
    return out;
  };
  const heads = j.nodes.filter((n) => n.name === "head" && n.mesh !== undefined); if (heads.length !== 1) throw new Error(`${file}: nodes named head with a mesh: ${heads.length}`);
  const node = heads[0]; const mesh = j.meshes[node.mesh]; const prim = mesh.primitives[0]; const names = (mesh.extras && mesh.extras.targetNames) || [];
  const numbers = node.extras && node.extras.partNumbers; if (!numbers || numbers.skin === undefined) throw new Error(`${file}: the node head carries no extras.partNumbers.skin`);
  if (prim.attributes._PART === undefined) throw new Error(`${file}: the head carries no _PART`);
  const jawAt = names.indexOf("jawOpen"); if (jawAt < 0 || !prim.targets || !prim.targets[jawAt] || prim.targets[jawAt].POSITION === undefined) throw new Error(`${file}: the head carries no shape jawOpen`);
  const n = j.accessors[prim.attributes.POSITION].count; const idx = accessor(prim.indices); const part = accessor(prim.attributes._PART); const jaw = accessor(prim.targets[jawAt].POSITION);
  const behind = new Uint8Array(n); for (const i of (node.extras.skinBehindTheLips || [])) behind[i] = 1;
  const step = (i) => Math.hypot(jaw[3 * i], jaw[3 * i + 1], jaw[3 * i + 2]); let most = 0; for (let i = 0; i < n; i++) most = Math.max(most, step(i));
  const upper = [], lower = []; let skin = 0;
  for (let t = 0; t < idx.length; t += 3) { const c = [idx[t], idx[t + 1], idx[t + 2]]; if (!c.every((i) => part[i] === numbers.skin)) continue; skin += 1;
    const low = c.every((i) => step(i) >= 0.5 * most), up = c.every((i) => step(i) < 0.5 * most), shows = c.every((i) => behind[i] === 0);
    if (low && shows) lower.push(...c); if (up && shows) upper.push(...c); }
  let indexSum = 0; for (let i = 0; i < idx.length; i++) indexSum = (indexSum + idx[i] * ((i % 251) + 1)) % 1000000007;
  return { n, indexCount: idx.length, indexSum, upper, lower, skinTris: skin, behind: (node.extras.skinBehindTheLips || []).length };
};

// Block A, the page's read after a still. Nothing of the page is changed by it: it reads the scene and the camera of the last draw that
// held the node vince_head, sums the posed points of the meshes on the CPU as the draw does on the card (the rest points plus weight times
// each shape's move, then the mesh's own world matrix), and gives: the stick's middle line and ends as the test's stickOf() finds them
// (the middle of its points, their longest spread; the inner end is here the end nearer the middle of the head's points); the inner end's
// 13 places as the row at line 665 lays them (the end's middle and 12 on a circle about it, square to the middle line, of the radius of
// the stick's points within 0.5 mm of that end: the page's own ring, after the page's own taper); for each place its px in the still and whether the line from it to the camera's place meets a triangle of any mesh
// under vince_head but the stick (the test's rayMeets); for each lip the place on the middle line (every 0.5 mm) nearest that lip's
// showing skin, the nearest place on that skin, their px and their distance. Lengths are given in the head's own mm (the world's metres
// divided by the head mesh's world scale).
const readPx = (page) => page.evaluate(() => {
  const scene = window.__pageWeightsLast, cam = window.__pageWeightsCam, K = window.__lipTris;
  if (!scene || !cam || !K) return { error: "no scene, no camera or no lip triangles" };
  const top = scene.getObjectByName("vince_head"); const pick = top.getObjectByName("toothpick"); const hn = top.getObjectByName("head");
  if (!pick || !pick.geometry) return { error: "no toothpick mesh" };
  let me = null; if (hn) hn.traverse((o) => { if (o.isMesh && o.morphTargetDictionary && !/^(eyeball_|toothpick)/.test(o.name) && (!me || o.geometry.attributes.position.count > me.geometry.attributes.position.count)) me = o; });
  if (!me) return { error: "no head mesh" };
  const V = pick.position.clone();
  const worldOf = (m) => {
    const g = m.geometry, pos = g.attributes.position, n = pos.count, out = new Float64Array(n * 3);
    const mt = g.morphAttributes && g.morphAttributes.position, inf = m.morphTargetInfluences, rel = g.morphTargetsRelative; const act = [];
    if (mt && inf) for (let k = 0; k < mt.length; k++) if (inf[k]) act.push(k);
    for (let i = 0; i < n; i++) { const bx = pos.getX(i), by = pos.getY(i), bz = pos.getZ(i); let x = bx, y = by, z = bz;
      for (const k of act) { const t = mt[k], w = inf[k]; if (rel) { x += w * t.getX(i); y += w * t.getY(i); z += w * t.getZ(i); } else { x += w * (t.getX(i) - bx); y += w * (t.getY(i) - by); z += w * (t.getZ(i) - bz); } }
      V.set(x, y, z).applyMatrix4(m.matrixWorld); out[3 * i] = V.x; out[3 * i + 1] = V.y; out[3 * i + 2] = V.z; }
    return out;
  };
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const at3 = (P, i) => [P[3 * i], P[3 * i + 1], P[3 * i + 2]];
  const e = me.matrixWorld.elements; const sc = Math.hypot(e[0], e[1], e[2]);
  const H = worldOf(me); const hN = H.length / 3; const C = [0, 0, 0]; for (let i = 0; i < hN; i++) { C[0] += H[3 * i] / hN; C[1] += H[3 * i + 1] / hN; C[2] += H[3 * i + 2] / hN; }
  const gi = me.geometry.index; let indexSum = 0; const indexCount = gi ? gi.count : 0;
  if (gi) for (let i = 0; i < gi.count; i++) indexSum = (indexSum + gi.array[i] * ((i % 251) + 1)) % 1000000007;
  const sameMesh = hN === K.n && indexCount === K.indexCount && indexSum === K.indexSum;
  // the stick
  const Q = worldOf(pick); const qN = Q.length / 3; const mid = [0, 0, 0]; for (let i = 0; i < qN; i++) { mid[0] += Q[3 * i] / qN; mid[1] += Q[3 * i + 1] / qN; mid[2] += Q[3 * i + 2] / qN; }
  let far0 = 0, dir = [1, 0, 0]; for (let i = 0; i < qN; i++) { const v = sub(at3(Q, i), mid); const d = Math.hypot(v[0], v[1], v[2]); if (d > far0) { far0 = d; dir = mul(v, 1 / d); } }
  for (let s = 0; s < 30; s++) { const next = [0, 0, 0]; for (let i = 0; i < qN; i++) { const v = sub(at3(Q, i), mid); const t = dot(v, dir); next[0] += t * v[0]; next[1] += t * v[1]; next[2] += t * v[2]; } const size = Math.hypot(next[0], next[1], next[2]); dir = mul(next, 1 / size); }
  let lo = Infinity, hi = -Infinity, radius = 0; const ts = new Float64Array(qN), rs = new Float64Array(qN);
  for (let i = 0; i < qN; i++) { const v = sub(at3(Q, i), mid); const t = dot(v, dir); ts[i] = t; rs[i] = Math.hypot(v[0] - t * dir[0], v[1] - t * dir[1], v[2] - t * dir[2]); lo = Math.min(lo, t); hi = Math.max(hi, t); radius = Math.max(radius, rs[i]); }
  let inner = add(mid, mul(dir, lo)), outer = add(mid, mul(dir, hi)); const dC = (p) => Math.hypot(p[0] - C[0], p[1] - C[1], p[2] - C[2]); const innerIsLow = dC(inner) <= dC(outer);
  const ring = []; let innerRadius = 0; for (let i = 0; i < qN; i++) { if ((innerIsLow ? ts[i] - lo : hi - ts[i]) > 0.0005 * sc) continue; ring.push(at3(Q, i)); innerRadius = Math.max(innerRadius, rs[i]); }
  if (!innerIsLow) { const t = inner; inner = outer; outer = t; dir = mul(dir, -1); }
  const far = hi - lo;
  const eye = V.setFromMatrixPosition(cam.matrixWorld).toArray();
  const px = (p) => { V.set(p[0], p[1], p[2]).project(cam); return [Math.round((V.x + 1) * 640 * 100) / 100, Math.round((1 - V.y) * 360 * 100) / 100]; };
  // the meshes the line to the eye may meet: every mesh under vince_head but the stick
  const walls = []; top.traverse((o) => { if (o.isMesh && o !== pick && o.geometry && o.geometry.attributes.position) walls.push({ name: o.name, P: o === me ? H : worldOf(o), idx: o.geometry.index ? o.geometry.index.array : null, shown: o.visible }); });
  const rayMeets = (o, d, P, a, b, c) => { const A = at3(P, a), e1 = sub(at3(P, b), A), e2 = sub(at3(P, c), A); const h = cross(d, e2), det = dot(e1, h); if (Math.abs(det) < 1e-18) return false;
    const s = sub(o, A), u = dot(s, h) / det; if (u < 0 || u > 1) return false; const q = cross(s, e1), v = dot(d, q) / det; if (v < 0 || u + v > 1) return false; return dot(e2, q) / det > 1e-6 * sc; };
  const sz = Math.hypot(dir[2], dir[0]); const uu = [-dir[2] / sz, 0, dir[0] / sz]; const vv = cross(dir, uu);
  const places = [inner]; for (let k = 0; k < 12; k++) { const ang = (k * Math.PI) / 6; places.push(add(inner, add(mul(uu, innerRadius * Math.cos(ang)), mul(vv, innerRadius * Math.sin(ang))))); }
  const placesPx = [], openFlags = [], metBy = {};
  for (const o of places) { let d = sub(eye, o); d = mul(d, 1 / Math.hypot(d[0], d[1], d[2])); let hidden = null;
    for (const w of walls) { if (hidden) break; const n3 = w.idx ? w.idx.length : w.P.length / 3;
      for (let t = 0; t < n3 && !hidden; t += 3) { const a = w.idx ? w.idx[t] : t, b = w.idx ? w.idx[t + 1] : t + 1, c = w.idx ? w.idx[t + 2] : t + 2; if (rayMeets(o, d, w.P, a, b, c)) hidden = w.name || "(no name)"; } }
    placesPx.push(px(o)); openFlags.push(hidden ? 0 : 1); if (hidden) metBy[hidden] = (metBy[hidden] || 0) + 1; }
  // the lips
  const closest = (p, a, b, c) => { const ab = sub(b, a), ac = sub(c, a), ap = sub(p, a); const d1 = dot(ab, ap), d2 = dot(ac, ap); if (d1 <= 0 && d2 <= 0) return a;
    const bp = sub(p, b), d3 = dot(ab, bp), d4 = dot(ac, bp); if (d3 >= 0 && d4 <= d3) return b;
    const vc = d1 * d4 - d3 * d2; if (vc <= 0 && d1 >= 0 && d3 <= 0) return add(a, mul(ab, d1 / (d1 - d3)));
    const cp = sub(p, c), d5 = dot(ab, cp), d6 = dot(ac, cp); if (d6 >= 0 && d5 <= d6) return c;
    const vb = d5 * d2 - d1 * d6; if (vb <= 0 && d2 >= 0 && d6 <= 0) return add(a, mul(ac, d2 / (d2 - d6)));
    const va = d3 * d6 - d5 * d4; if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) return add(b, mul(sub(c, b), (d4 - d3) / ((d4 - d3) + (d5 - d6))));
    const den = 1 / (va + vb + vc); return add(a, add(mul(ab, vb * den), mul(ac, vc * den))); };
  const along = []; for (let t = 0; t <= far; t += 0.0005 * sc) along.push(add(inner, mul(dir, t)));
  const lipOf = (tris) => { let m = Infinity, at = -1, on = null; const near = 0.03 * sc;
    for (let k = 0; k < along.length; k++) { const p = along[k];
      for (let t = 0; t < tris.length; t += 3) { const a = at3(H, tris[t]); if (Math.abs(a[0] - p[0]) > near || Math.abs(a[1] - p[1]) > near || Math.abs(a[2] - p[2]) > near) continue;
        const c = closest(p, a, at3(H, tris[t + 1]), at3(H, tris[t + 2])); const d = Math.hypot(c[0] - p[0], c[1] - p[1], c[2] - p[2]); if (d < m) { m = d; at = k; on = c; } } }
    if (at < 0) return { mm: null };
    const a = px(along[at]), b = px(on); return { mm: (1000 * m) / sc, atMm: at * 0.5, stickPx: a, lipPx: b, pxApart: Math.round(Math.hypot(a[0] - b[0], a[1] - b[1]) * 100) / 100 }; };
  const lips = sameMesh ? { upper: lipOf(K.upper), lower: lipOf(K.lower) } : null;
  // mostm_draw.mjs, the lines more (mostm_words.txt): the head's matrix, the camera's place and the world's up in the head mesh's own frame.
  const inv = me.matrixWorld.clone().invert(); const camInHead = V.set(eye[0], eye[1], eye[2]).applyMatrix4(inv).toArray(); const worldUpInHead = V.set(0, 1, 0).transformDirection(inv).toArray();
  const matrices = { headMatrix: Array.from(me.matrixWorld.elements), topMatrix: Array.from(top.matrixWorld.elements), stickMatrix: Array.from(pick.matrixWorld.elements), stickParent: pick.parent ? pick.parent.name : null, headParent: me.parent ? me.parent.name : null,
    camInHead, worldUpInHead, camDistM: Math.hypot(camInHead[0], camInHead[1], camInHead[2]) };
  return { ...matrices, sameMesh, headPoints: hN, indexCount, indexSum, scale: sc, stickPoints: qN, lengthMm: (1000 * far) / sc, radiusMm: (1000 * radius) / sc, innerRadiusMm: (1000 * innerRadius) / sc, ringPoints: ring.length,
    innerPx: px(inner), outerPx: px(outer), midPx: px(mid), placesPx, openFlags, open: openFlags.reduce((a, b) => a + b, 0), metBy, walls: walls.map((w) => `${w.name}:${w.P.length / 3}${w.shown ? "" : ":hidden"}`), eye, lips,
    camFov: cam.fov ?? null };
});
// ---- the end of block A

mkdirSync(OUT, { recursive: true });
const say = (s) => console.log(s);
const T0 = Date.now();
const sec = () => ((Date.now() - T0) / 1000).toFixed(0);
const sum = { written: 0, errors: 0, d2: [], d3: [], d4w: 0, d4s: 0, posed: 0, laidLow: null, pxRead: 0, pxErrors: 0 };
say(`mostm_draw.mjs: stills wanted ${WANTED} | ${POSES.length} poses: ${POSES.map((p) => p.name).join(" ")} | views ${VIEWS.join(",")} | cells ${CELLS.map((c) => `${c.tier}/${c.side}`).join(" ")} | out ${OUT}`);

// One still. pose null: the game's own idle rest, nothing laid by the bench.
const drawOne = (page, cam, pose) => page.evaluate(({ man, cam, look, pose }) => {
  const w = window.vrPoker.state();
  const baseTick = 1200;
  w.tick = baseTick + 60;
  w.talk.speaking.length = 0;
  const m = w.men[man];
  m.lineId = null; m.lastLineId = null; m.lineSince = 0; m.lineUntil = 0;
  m.action = "idle"; m.actionSince = 0; m.actionUntil = 0; m.temper = 0; m.tells = [];
  m.lookPoint = look; m.lookFromPoint = look; m.lookFromEyes = look; m.lookFromShoulders = look; m.lookFromStand = look;
  m.lookSince = baseTick - 120;
  window.vrPoker.setCamera(cam.from, cam.aim, cam.fov);
  window.__benchPose = pose; window.__benchLaid = 0;
  try { return window.vrPoker.still("eyes"); } finally { window.__benchPose = null; }
}, { man: MAN, cam, look: SEAT_EYE, pose });

// What stands on the head after a still: every weight of every shape mesh under vince_head (by name; the largest mesh under the node head
// is named), the stick's place, how often the bench laid its pose during the still. A read; nothing is changed.
const readBack = (page) => page.evaluate((man) => {
  const scene = window.__pageWeightsLast; if (!scene) return { error: "no draw held the node vince_head" };
  const top = scene.getObjectByName("vince_head"); const hn = top.getObjectByName("head"); let me = null; const all = {}; let meshes = 0;
  top.traverse((o) => { if (o.isMesh && o.morphTargetDictionary && o.morphTargetInfluences) { meshes += 1; for (const n in o.morphTargetDictionary) { const v = o.morphTargetInfluences[o.morphTargetDictionary[n]]; if (v && !(n in all)) all[n] = v; } } });
  if (hn) hn.traverse((o) => { if (o.isMesh && o.morphTargetDictionary && !/^(eyeball_|toothpick)/.test(o.name) && (!me || o.geometry.attributes.position.count > me.geometry.attributes.position.count)) me = o; });
  const big = {}; if (me) for (const n in me.morphTargetDictionary) big[n] = me.morphTargetInfluences[me.morphTargetDictionary[n]];
  const pick = top.getObjectByName("toothpick"); const w = window.vrPoker.state(); const m = w.men[man];
  return { tick: w.tick, action: m.action, lineId: m.lineId, meshes, meshName: me ? me.name : null, meshPoints: me ? me.geometry.attributes.position.count : null, big, all,
    stick: pick ? pick.position.toArray() : null, stickPoints: pick && pick.geometry ? pick.geometry.attributes.position.count : null, laid: window.__benchLaid || 0 };
}, MAN);

for (const cell of CELLS) {
  const tag = `${cell.tier}_${cell.side}`;
  let page = null, close = null;
  try {
    const stick = stickOf(cell.file);
    say(`CELL ${tag} at ${sec()} s: ${cell.file} | ${stick.bytes} B | the file's toothpick at (${stick.place.map((v) => v.toFixed(6)).join(", ")}) | rideM names ${Object.keys(stick.rideM).length}`);
    ({ page, close } = await openPage({ width: 1280, height: 720, tier: cell.tier, seed: 1987, query: { preset: "hand.before-draw" } }));
    await page.addInitScript(() => {
      window.__pageWeightsLast = null; window.__benchPose = null; window.__benchLaid = 0; const t = new EventTarget(); window.__THREE_DEVTOOLS__ = t;
      t.addEventListener("observe", (e) => { const o = e.detail; if (!o || !o.isWebGLRenderer) return; const draw = o.render;
        o.render = function (s, c) {
          if (s && s.isScene) { const top = s.getObjectByName("vince_head");
            if (top) { window.__pageWeightsLast = s; window.__pageWeightsCam = c; const P = window.__benchPose;
              if (P) {
                top.traverse((m) => { if (m.isMesh && m.morphTargetDictionary && m.morphTargetInfluences) for (const n in m.morphTargetDictionary) m.morphTargetInfluences[m.morphTargetDictionary[n]] = P.w[n] ?? 0; });
                const pick = top.getObjectByName("toothpick");
                if (pick && P.stick) { pick.position.set(P.stick[0], P.stick[1], P.stick[2]); pick.updateMatrix(); pick.updateMatrixWorld(true); }
                window.__benchLaid = (window.__benchLaid || 0) + 1;
              } } }
          return draw.call(this, s, c); }; });
    });
    await page.route("**/audio/*/voice/*.json", (route) => route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(PEAK_SOUND) }));
    let served = 0;
    await page.route(`**/vince-head.${cell.tier}.glb*`, (route) => { served += 1; return route.fulfill({ status: 200, contentType: "model/gltf-binary", body: stick.body }); });
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.waitForFunction(() => Boolean(window.vrPoker && window.vrPoker.ready), null, { timeout: 600000 });
    await page.evaluate(() => window.vrPoker.ready);
    await page.evaluate(() => window.vrPoker.step(60));
    say(`   ${tag}: the page is ready at ${sec()} s; the given file was served ${served} time(s)`);
    // NEW TEXT, block B: the given file's lip triangles are laid on the window once, for the read after each still (no draw reads them).
    const kinds = kindsOf(cell.file);
    await page.evaluate((k) => { window.__lipTris = k; }, kinds);
    say(`   ${tag}: the file's head ${kinds.n} points, ${kinds.indexCount / 3} triangles, of the skin ${kinds.skinTris}; the upper lip's showing skin ${kinds.upper.length / 3} triangles, the lower's ${kinds.lower.length / 3}; points behind the lips ${kinds.behind}`);
    if (!served) throw new Error("the page never asked for the head file: the given file is not what is drawn");

    let inRow = 0;
    const one = async (view, name, pose, source) => {
      const file = `${OUT}/${tag}_${view}_${name}.png`; const t = Date.now();
      try {
        const url = await drawOne(page, CAMS[view], pose);
        const png = pngOf(url); writeFileSync(file, png);
        const back = await readBack(page);
        let dW = null, dS = null;
        if (pose && back.big) { dW = 0; for (const n in back.big) dW = Math.max(dW, Math.abs(back.big[n] - (pose.w[n] ?? 0))); }
        if (pose && back.stick) dS = mm(back.stick, pose.stick) / 1000;
        appendFileSync(`${OUT}/weights.jsonl`, JSON.stringify({ cell: file, tier: cell.tier, side: cell.side, view, pose: name, source, bytes: png.length, seconds: (Date.now() - t) / 1000, laid: back.laid, tick: back.tick, action: back.action,
          meshName: back.meshName, meshPoints: back.meshPoints, meshes: back.meshes, stickPoints: back.stickPoints, stickM: back.stick, askedStickM: pose ? pose.stick : null, weightOff: dW, stickOffM: dS, shapes: back.all, error: back.error ?? null }) + "\n");
        sum.written += 1; inRow = 0;
        // NEW TEXT, block C: the px read after the still is written; an error of it is logged and counted, the still stands.
        try {
          const p = await readPx(page);
          appendFileSync(`${OUT}/px.jsonl`, JSON.stringify({ file: `${tag}_${view}_${name}.png`, tier: cell.tier, side: cell.side, view, pose: name, source, ...p }) + "\n");
          if (p.error || !p.sameMesh) { sum.pxErrors += 1; say(`   PX NOT READ ${tag} ${view} ${name}: ${p.error ?? `the page's head mesh is not the file's (points ${p.headPoints}, index ${p.indexCount}, sum ${p.indexSum})`}`); } else sum.pxRead += 1;
        } catch (e) { sum.pxErrors += 1; say(`   PX ERROR ${tag} ${view} ${name}: ${String(e && e.message ? e.message : e).slice(0, 300)}`); }
        if (pose) { sum.posed += 1; if (dW !== null) sum.d4w = Math.max(sum.d4w, dW); if (dS !== null) sum.d4s = Math.max(sum.d4s, dS); if (dW === null || dS === null) sum.d4w = Math.max(sum.d4w, 9); if (sum.laidLow === null || back.laid < sum.laidLow) sum.laidLow = back.laid; }
        say(`   ${tag}_${view}_${name}.png ${png.length} B in ${((Date.now() - t) / 1000).toFixed(1)} s (at ${sec()} s) | bench laid ${back.laid} time(s) | weight off ${dW === null ? "-" : dW.toExponential(1)} | stick off ${dS === null ? "-" : dS.toExponential(1)} m${back.error ? ` | READ ERROR ${back.error}` : ""}`);
        return { png, back };
      } catch (e) {
        sum.errors += 1; inRow += 1;
        say(`   STILL ERROR ${tag} ${view} ${name}: ${String(e && e.message ? e.message : e).slice(0, 400)}`);
        if (inRow >= 3) throw new Error(`three stills in a row threw in the cell ${tag}`);
        return null;
      }
    };

    // The two controls at the seat.
    const g = await one("seat", "gameRest", null, "the game's own idle rest, no bench pose");
    if (g && g.back && g.back.stick) {
      const bySum = rideOf(stick.rest, stick.rideM, g.back.all);
      const off = mm(bySum, g.back.stick);
      sum.d3.push({ tag, offMm: off });
      say(`   R3 ${tag}: at gameRest the game's stick stands at (${g.back.stick.map((v) => v.toFixed(6)).join(", ")}); by the sum with the weights read (${Object.keys(g.back.all).length} not 0) at (${bySum.map((v) => v.toFixed(6)).join(", ")}); apart ${off.toFixed(6)} mm | shape meshes ${g.back.meshes}, the largest ${g.back.meshName} ${g.back.meshPoints} points, the stick ${g.back.stickPoints} points`);
      const b = await one("seat", "benchOfGameRest", { w: g.back.all, stick: bySum }, "the bench laying the weights read at gameRest");
      if (b) { const same = Buffer.compare(g.png, b.png) === 0; sum.d2.push({ tag, same, a: g.png.length, b: b.png.length }); say(`   R2 ${tag}: benchOfGameRest ${b.png.length} B against gameRest ${g.png.length} B: the same bytes ${same ? "YES" : "NO"}`); }
      else sum.d2.push({ tag, same: false, a: g.png.length, b: -1 });
    } else { sum.d3.push({ tag, offMm: null }); sum.d2.push({ tag, same: false, a: -1, b: -1 }); say(`   R2, R3 ${tag}: NOT READ: gameRest gave no still or no stick`); }

    for (const view of VIEWS) for (const p of POSES) await one(view, p.name, { w: p.w, stick: rideOf(stick.rest, stick.rideM, p.w) }, p.source);
  } catch (e) {
    sum.errors += 1;
    say(`CELL ERROR ${tag}: ${String(e && e.stack ? e.stack : e).slice(0, 900)}`);
  } finally {
    if (close) { try { await close(); } catch (e) { say(`   ${tag}: close threw: ${String(e).slice(0, 200)}`); } }
  }
}

say(`END at ${sec()} s: stills written ${sum.written} of ${WANTED} | errors ${sum.errors} | posed stills ${sum.posed}`);
say(`R1 (${WANTED} stills, no error): ${sum.written === WANTED && sum.errors === 0 ? "HELD" : "NOT HELD"}`);
say(`R2 (benchOfGameRest the same bytes as gameRest, each cell): ${sum.d2.map((d) => `${d.tag} ${d.same ? "YES" : "NO"} (${d.b} B against ${d.a} B)`).join("; ")} : ${sum.d2.length === CELLS.length && sum.d2.every((d) => d.same) ? "HELD" : "NOT HELD"}`);
say(`R3 (the sum within 0.001 mm of the game's stick at gameRest, each cell): ${sum.d3.map((d) => `${d.tag} ${d.offMm === null ? "not read" : d.offMm.toFixed(6) + " mm"}`).join("; ")} : ${sum.d3.length === CELLS.length && sum.d3.every((d) => d.offMm !== null && d.offMm <= 0.001) ? "HELD" : "NOT HELD"}`);
say(`R4 (read back after every posed still: weights within 0.000001, the stick within 0.000001 m): the largest weight off ${sum.d4w.toExponential(2)}, the largest stick off ${sum.d4s.toExponential(2)} m over ${sum.posed} posed stills; the fewest times the bench laid a pose in one still: ${sum.laidLow} : ${sum.posed > 0 && sum.d4w <= 1e-6 && sum.d4s <= 1e-6 && sum.laidLow >= 1 ? "HELD" : "NOT HELD"}`);
say(`P1 (the px read after every still, none in error): read ${sum.pxRead} of ${WANTED}, in error or not read ${sum.pxErrors} : ${sum.pxRead === WANTED && sum.pxErrors === 0 ? "HELD" : "NOT HELD"}`);
process.exitCode = sum.errors ? 3 : 0;
