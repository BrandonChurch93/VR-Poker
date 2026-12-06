#!/usr/bin/env node
// PACKS A MAN'S ROUGH BODY INTO ITS SHARE OF THE ROUGH FRAME (the lead's rulings B373 and B412, Dec 4, 2026).
//
//   node pipeline/blender/rough_pack.mjs <plan.json> <in.glb> <out.glb> [--record <file.json>]
//
// The share (config/showcase.json, budgets.rough.shares.eachMan.body): 2 draws in the main pass, 1 in the lamp's
// shadow pass, under 10,000 triangles with BOTH passes counted, as pipeline/look/bench/whole_game_join1/drawlines.mjs
// counts them. The sum this tool holds to is, over the plan's meshes,
//     (the mesh's own triangles) + (what it draws in the shadow pass: its shadow set if it has one, its own
//     triangles again if it casts without one, nothing if it casts none).
//
// What it does, and nothing else:
//   - reads the rough file the Blender build wrote (many skinned meshes, one material each);
//   - thins each part to the count the plan gives it (meshoptimizer; corners are never moved, each kept corner
//     keeps its own place, normal, UV, joints and weights);
//   - joins the parts into the plan's meshes. A mesh marked "painted" gets one material and every corner the
//     linear colour of the part it came from (COLOR_0), so parts of many flat colours cost one draw;
//     a part the plan names under "ribs" has that colour made lighter and darker corner by corner, by the
//     tone the build wrote as the corner's U (a knit's ribs with no picture and no draw of their own);
//   - writes "castShadow": false into the glTF `extras` of a mesh's node when the plan says it casts none
//     (three.js's GLTFLoader puts `extras` in `userData`; the man's loader reads `userData.castShadow`);
//   - when a mesh of the plan has "shadow", puts a second, coarser set of triangles after the mesh's own in the
//     same index list and writes "shadowDraw": { "start", "count" } (in indices) into the node's `extras`. The
//     man's loader draws [0, start) in the main pass and [start, start + count) in the lamp's shadow pass
//     (`onBeforeShadow`, `onAfterShadow`, the way the player's rough hand does it, a1e937b8): the mesh then costs
//     one draw in each pass, and what casts need not be what is seen. The shadow set is thinned from the parts
//     named (arms, hands, trunk), keeps their joints and weights, and takes its corners' places from them, so a
//     chord across a round sleeve lies inside the sleeve;
//   - when a mesh of the plan has "shadowOnly": { "<part>": { "bones": [...] } }, leaves the triangles of that
//     part that hang on those bones alone out of the mesh's own draw; the shadow set is thinned from the whole
//     part, so the piece still casts (Donnie's neck piece, B1395 (1): his head brings its own neck);
//   - keeps every bone, the skin, every animation and every mesh named in "keep" byte for byte in its numbers.
// It exits 1 when the sum is not under the plan's limit, or when a part of the file is in no mesh of the plan.
// The film file is not read and not written.
//
// Same input and same plan give the same bytes (no clock, no random number).
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { MeshoptSimplifier } from "meshoptimizer";

await MeshoptSimplifier.ready;

const argv = process.argv.slice(2);
const recordAt = argv.indexOf("--record");
const recordPath = recordAt >= 0 ? argv.splice(recordAt, 2)[1] : null;
const [planPath, inPath, outPath] = argv;
if (!planPath || !inPath || !outPath) {
  console.error("usage: node pipeline/blender/rough_pack.mjs <plan.json> <in.glb> <out.glb> [--record <file.json>]");
  process.exit(2);
}
const plan = JSON.parse(readFileSync(planPath, "utf8"));
const raw = readFileSync(inPath);
if (raw.toString("ascii", 0, 4) !== "glTF") throw new Error(`${inPath} is not a GLB`);
const jsonLen = raw.readUInt32LE(12);
const gltf = JSON.parse(raw.toString("utf8", 20, 20 + jsonLen));
const binLen = raw.readUInt32LE(20 + jsonLen);
const bin = raw.subarray(28 + jsonLen, 28 + jsonLen + binLen);
const sha = (b) => createHash("sha256").update(b).digest("hex");

const SIZE = { 5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4 };
const COUNT = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };
const ARRAY = { 5121: Uint8Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array };

/** An accessor's numbers, tightly packed, as a typed array of its own component type. */
const read = (index) => {
  const a = gltf.accessors[index];
  if (a.sparse) throw new Error(`accessor ${index} is sparse: not read by this tool`);
  const view = gltf.bufferViews[a.bufferView];
  const n = COUNT[a.type];
  const size = SIZE[a.componentType];
  const stride = view.byteStride ?? n * size;
  const start = (view.byteOffset ?? 0) + (a.byteOffset ?? 0);
  const Out = ARRAY[a.componentType];
  if (!Out) throw new Error(`accessor ${index}: component type ${a.componentType} is not read by this tool`);
  const out = new Out(a.count * n);
  const bytes = new Uint8Array(out.buffer);
  for (let i = 0; i < a.count; i++) bytes.set(bin.subarray(start + i * stride, start + i * stride + n * size), i * n * size);
  return out;
};

// ---- the new file's accessors: every one in its own view, each view starting on a multiple of 4 ----
const chunks = [];
let length = 0;
const views = [];
const accessors = [];
const put = (array, componentType, type, target, extra = {}) => {
  const bytes = Buffer.from(array.buffer, array.byteOffset, array.byteLength);
  const pad = (4 - (length % 4)) % 4;
  if (pad) { chunks.push(Buffer.alloc(pad)); length += pad; }
  views.push({ buffer: 0, byteOffset: length, byteLength: bytes.length, ...(target ? { target } : {}) });
  chunks.push(bytes);
  length += bytes.length;
  accessors.push({ bufferView: views.length - 1, componentType, count: array.length / COUNT[type], type, ...extra });
  return accessors.length - 1;
};
const carried = new Map();
/** An accessor of the old file, taken over as it is (its numbers, its type, its min and max). */
const carry = (index, target) => {
  if (carried.has(index)) return carried.get(index);
  const a = gltf.accessors[index];
  const extra = {};
  for (const k of ["min", "max", "normalized", "name"]) if (a[k] !== undefined) extra[k] = a[k];
  const at = put(read(index), a.componentType, a.type, target, extra);
  carried.set(index, at);
  return at;
};

// ---- the parts ----
const meshIndexByName = new Map(gltf.meshes.map((m, i) => [m.name, i]));
const nodeOfMesh = new Map();
gltf.nodes.forEach((n, i) => { if (n.mesh !== undefined) nodeOfMesh.set(n.mesh, i); });
const inPlan = new Set(plan.meshes.flatMap((m) => Object.keys(m.parts)));
const keep = new Set(plan.keep ?? []);
for (const m of gltf.meshes) {
  if (!inPlan.has(m.name) && !keep.has(m.name)) throw new Error(`the file's mesh ${m.name} is in no mesh of the plan and not in "keep"`);
}
for (const name of [...inPlan, ...keep]) if (!meshIndexByName.has(name)) throw new Error(`the plan names ${name}, which is not in the file`);

/** A part's triangles as nine numbers each (for the rays below). */
const trianglesOf = (name) => {
  const p = gltf.meshes[meshIndexByName.get(name)].primitives[0];
  const pos = read(p.attributes.POSITION);
  const index = read(p.indices);
  const out = new Float64Array(index.length * 3);
  for (let i = 0; i < index.length; i++) for (let k = 0; k < 3; k++) out[i * 3 + k] = pos[index[i] * 3 + k];
  return out;
};
/** True when the ray from o along d meets a triangle of `tris` nearer than `reach`. */
const meets = (o, d, tris, reach) => {
  for (let t = 0; t < tris.length; t += 9) {
    const e1x = tris[t + 3] - tris[t], e1y = tris[t + 4] - tris[t + 1], e1z = tris[t + 5] - tris[t + 2];
    const e2x = tris[t + 6] - tris[t], e2y = tris[t + 7] - tris[t + 1], e2z = tris[t + 8] - tris[t + 2];
    const px = d[1] * e2z - d[2] * e2y, py = d[2] * e2x - d[0] * e2z, pz = d[0] * e2y - d[1] * e2x;
    const det = e1x * px + e1y * py + e1z * pz;
    if (Math.abs(det) < 1e-14) continue;
    const tx = o[0] - tris[t], ty = o[1] - tris[t + 1], tz = o[2] - tris[t + 2];
    const u = (tx * px + ty * py + tz * pz) / det;
    if (u < -1e-6 || u > 1 + 1e-6) continue;
    const qx = ty * e1z - tz * e1y, qy = tz * e1x - tx * e1z, qz = tx * e1y - ty * e1x;
    const v = (d[0] * qx + d[1] * qy + d[2] * qz) / det;
    if (v < -1e-6 || u + v > 1 + 1e-6) continue;
    const far = (e2x * qx + e2y * qy + e2z * qz) / det;
    if (far > 1e-4 && far < reach) return true;
  }
  return false;
};
/**
 * The triangles of a part that nothing outside can see in the file's own pose: from four places on the triangle,
 * along its outward normal and along eight directions 50 degrees off it, every ray meets a covering part within
 * `reachM`. What shows is then grown by `ringsKept` rings of neighbours, so an edge that an action opens a little
 * (a cuff, a collar, the front of a jacket) still has cloth behind it. Returns the kept index list.
 */
const dropHidden = (name, pos, nor, index, rule) => {
  const cover = [];
  for (const c of rule.under) cover.push(trianglesOf(c));
  const tris = new Float64Array(cover.reduce((s, c) => s + c.length, 0));
  let at = 0;
  for (const c of cover) { tris.set(c, at); at += c.length; }
  const reach = rule.reachM ?? 0.06;
  const count = index.length / 3;
  const hidden = new Uint8Array(count);
  const cos = Math.cos((50 * Math.PI) / 180), sin = Math.sin((50 * Math.PI) / 180);
  for (let t = 0; t < count; t++) {
    const [a, b, c] = [index[t * 3], index[t * 3 + 1], index[t * 3 + 2]];
    const A = [pos[a * 3], pos[a * 3 + 1], pos[a * 3 + 2]], B = [pos[b * 3], pos[b * 3 + 1], pos[b * 3 + 2]], C = [pos[c * 3], pos[c * 3 + 1], pos[c * 3 + 2]];
    let n = [(B[1] - A[1]) * (C[2] - A[2]) - (B[2] - A[2]) * (C[1] - A[1]), (B[2] - A[2]) * (C[0] - A[0]) - (B[0] - A[0]) * (C[2] - A[2]), (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0])];
    const len = Math.hypot(...n);
    if (len < 1e-14) { hidden[t] = 1; continue; }
    n = n.map((x) => x / len);
    // Outward is the side the corners' normals point to.
    const vn = [0, 1, 2].map((k) => nor[a * 3 + k] + nor[b * 3 + k] + nor[c * 3 + k]);
    if (n[0] * vn[0] + n[1] * vn[1] + n[2] * vn[2] < 0) n = n.map((x) => -x);
    const side = Math.abs(n[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0];
    let t1 = [n[1] * side[2] - n[2] * side[1], n[2] * side[0] - n[0] * side[2], n[0] * side[1] - n[1] * side[0]];
    const l1 = Math.hypot(...t1);
    t1 = t1.map((x) => x / l1);
    const t2 = [n[1] * t1[2] - n[2] * t1[1], n[2] * t1[0] - n[0] * t1[2], n[0] * t1[1] - n[1] * t1[0]];
    const dirs = [n];
    for (let k = 0; k < 8; k++) { const ang = (k * Math.PI) / 4; dirs.push([0, 1, 2].map((i) => cos * n[i] + sin * (Math.cos(ang) * t1[i] + Math.sin(ang) * t2[i]))); }
    const mid = [0, 1, 2].map((k) => (A[k] + B[k] + C[k]) / 3);
    const places = [mid, ...[A, B, C].map((P) => [0, 1, 2].map((k) => mid[k] * 0.4 + P[k] * 0.6))];
    let all = true;
    for (const place of places) {
      const o = place.map((x, k) => x + n[k] * 1e-4);
      for (const d of dirs) if (!meets(o, d, tris, reach)) { all = false; break; }
      if (!all) break;
    }
    hidden[t] = all ? 1 : 0;
  }
  // Corners at one place are one corner here (the file splits them at UV seams).
  const place = new Map();
  const welded = new Int32Array(pos.length / 3);
  for (let v = 0; v < welded.length; v++) {
    const key = `${Math.round(pos[v * 3] * 1e5)},${Math.round(pos[v * 3 + 1] * 1e5)},${Math.round(pos[v * 3 + 2] * 1e5)}`;
    if (!place.has(key)) place.set(key, place.size);
    welded[v] = place.get(key);
  }
  const first = hidden.reduce((s, h) => s + h, 0);
  for (let ring = 0; ring < (rule.ringsKept ?? 2); ring++) {
    const shows = new Uint8Array(place.size);
    for (let t = 0; t < count; t++) if (!hidden[t]) for (let k = 0; k < 3; k++) shows[welded[index[t * 3 + k]]] = 1;
    for (let t = 0; t < count; t++) if (hidden[t] && (shows[welded[index[t * 3]]] || shows[welded[index[t * 3 + 1]]] || shows[welded[index[t * 3 + 2]]])) hidden[t] = 2;
    for (let t = 0; t < count; t++) if (hidden[t] === 2) hidden[t] = 0;
  }
  const kept = [];
  for (let t = 0; t < count; t++) if (!hidden[t]) kept.push(index[t * 3], index[t * 3 + 1], index[t * 3 + 2]);
  return { kept: Uint32Array.from(kept), hiddenAtFirst: first, dropped: count - kept.length / 3 };
};

/** The joints' names of the skin a part's node wears, by the joint's number in JOINTS_0. */
const jointNamesOf = (name) => {
  const node = gltf.nodes[nodeOfMesh.get(meshIndexByName.get(name))];
  if (node.skin === undefined) throw new Error(`${name}: no skin, so no bones to tell a piece by`);
  return gltf.skins[node.skin].joints.map((j) => gltf.nodes[j].name);
};
/**
 * The plan's "shadowOnly" (B1395 (1), Dec 6, 2026): the triangles of a part every corner of which hangs on the
 * named bones and no other are left out of the mesh's own draw. The shadow set is thinned from the whole part
 * as before, so what the part casts does not change. Returns the kept index list and how many went.
 */
const leaveOut = (name, index, jnt, wgt, rule) => {
  const names = jointNamesOf(name);
  const only = new Set(rule.bones);
  for (const b of only) if (!names.includes(b)) throw new Error(`${name}: "shadowOnly" names the bone ${b}, which its skin has not`);
  const onNamed = (v) => { for (let k = 0; k < 4; k++) if (wgt[v * 4 + k] > 0 && !only.has(names[jnt[v * 4 + k]])) return false; return true; };
  const kept = [];
  for (let t = 0; t < index.length; t += 3) if (!(onNamed(index[t]) && onNamed(index[t + 1]) && onNamed(index[t + 2]))) kept.push(index[t], index[t + 1], index[t + 2]);
  const left = (index.length - kept.length) / 3;
  if (left === 0) throw new Error(`${name}: "shadowOnly" leaves no triangle out; the plan's rule meets nothing`);
  return { kept: Uint32Array.from(kept), left };
};

const thin = (name, asked, paint, hide, forShadow = false, ribs = undefined, shadowOnly = undefined) => {
  // A part's number is the triangles asked; a part may instead give { triangles, lockBorder, greatestError, weld, permissive } where
  // the plan's own rule stops it short (a shoe of many loose shells, a zipper's two tapes).
  const target = typeof asked === "number" ? asked : asked.triangles;
  const own = typeof asked === "number" ? {} : asked;
  const mesh = gltf.meshes[meshIndexByName.get(name)];
  if (mesh.primitives.length !== 1) throw new Error(`${name} has ${mesh.primitives.length} primitives: this tool reads one`);
  const p = mesh.primitives[0];
  const material = gltf.materials[p.material];
  const pos = read(p.attributes.POSITION);
  const nor = read(p.attributes.NORMAL);
  const uv = p.attributes.TEXCOORD_0 !== undefined ? read(p.attributes.TEXCOORD_0) : new Float32Array((pos.length / 3) * 2);
  const jnt = read(p.attributes.JOINTS_0);
  const wgt = read(p.attributes.WEIGHTS_0);
  if (!(wgt instanceof Float32Array)) throw new Error(`${name}: weights are not floats`);
  let index = Uint32Array.from(read(p.indices));
  const from = index.length / 3;
  let leftOut = 0;
  if (shadowOnly && !forShadow) {
    const r = leaveOut(name, index, jnt, wgt, shadowOnly);
    index = r.kept;
    leftOut = r.left;
  }
  let hid = null;
  if (hide) {
    hid = dropHidden(name, pos, nor, index, hide);
    index = hid.kept;
  }
  let kept = index;
  let error = 0;
  // A part with ribs is not thinned: its columns of corners are its ribs.
  if (ribs !== undefined && target < index.length / 3) throw new Error(`${name}: the plan gives it ribs and asks ${target} of its ${index.length / 3} triangles; a part with ribs is taken whole`);
  if (target < index.length / 3) {
    // The normals count in what a collapse costs, so a fold (a lapel, a collar, a knuckle) is given up last.
    const weights = [plan.normalWeight ?? 0.5, plan.normalWeight ?? 0.5, plan.normalWeight ?? 0.5];
    const flags = [...((own.lockBorder ?? plan.lockBorder) === false ? [] : ["LockBorder"]), ...(own.permissive ? ["Permissive"] : [])];
    // A shadow set is only ever seen as a shadow: its borders are free and its error is whatever the count asks.
    if (forShadow) {
      // Corners at one place are one corner for a shadow (the file splits them where UVs or normals part).
      const first = new Map();
      const welded = Uint32Array.from(index, (v) => {
        const key = `${pos[v * 3]},${pos[v * 3 + 1]},${pos[v * 3 + 2]}`;
        if (!first.has(key)) first.set(key, v);
        return first.get(key);
      });
      [kept, error] = MeshoptSimplifier.simplify(welded, pos, 3, target * 3, plan.shadowGreatestError ?? 0.03, ["Permissive"]);
      // A part of many loose shells (a jacket with its collar, lapels and flaps) stops early: its corners are then
      // gathered by place instead, shells and all, which is what a shadow needs.
      if (kept.length / 3 > target * 1.1) [kept, error] = MeshoptSimplifier.simplifySloppy(welded, pos, 3, null, target * 3, 1);
    }
    else {
      // A part going into a painted mesh has no use for its UVs, so corners the file split only for a UV seam are
      // one corner again ("normal": same place and same normal). A part of hard-edged small shells may ask for
      // "place": corners at one place are one, and the shading across its hard edges is given up with them.
      const weld = own.weld ?? (plan.meshes.some((m) => m.painted && name in m.parts) ? "normal" : "none");
      let from = index;
      if (weld !== "none") {
        const first = new Map();
        from = Uint32Array.from(index, (v) => {
          let key = `${pos[v * 3]},${pos[v * 3 + 1]},${pos[v * 3 + 2]}`;
          if (weld === "normal") key += `,${nor[v * 3].toFixed(3)},${nor[v * 3 + 1].toFixed(3)},${nor[v * 3 + 2].toFixed(3)}`;
          if (!first.has(key)) first.set(key, v);
          return first.get(key);
        });
      }
      [kept, error] = MeshoptSimplifier.simplifyWithAttributes(from, pos, 3, nor, 3, weights, null, target * 3, own.greatestError ?? plan.greatestError ?? 0.05, flags);
    }
  }
  const map = new Int32Array(pos.length / 3).fill(-1);
  let n = 0;
  for (const v of kept) if (map[v] === -1) map[v] = n++;
  const out = { name, from, hid, leftOut, tris: kept.length / 3, error, n, material, pos: new Float32Array(n * 3), nor: new Float32Array(n * 3), uv: new Float32Array(n * 2), jnt: new Uint8Array(n * 4), wgt: new Float32Array(n * 4), col: new Float32Array(n * 3), idx: Uint32Array.from(kept, (v) => map[v]) };
  if (paint === undefined && material.pbrMetallicRoughness?.baseColorTexture && plan.meshes.some((m) => m.painted && name in m.parts)) throw new Error(`${name}: its material has a picture; the plan must give the part a colour ("paint")`);
  const colour = paint ?? (material.pbrMetallicRoughness?.baseColorFactor ?? [1, 1, 1]).slice(0, 3);
  out.colour = colour;
  for (let v = 0; v < map.length; v++) {
    const to = map[v];
    if (to === -1) continue;
    // Ribs (a painted part with no picture): the build wrote how light each corner is, 0 to 1, as its U; the
    // paint goes from (1 - ribs) of itself at 0 to (1 + ribs) at 1, so a corner at 0.5 wears the paint itself.
    const shade = ribs === undefined ? 1 : 1 + ribs * (2 * Math.min(1, Math.max(0, uv[v * 2])) - 1);
    for (let k = 0; k < 3; k++) { out.pos[to * 3 + k] = pos[v * 3 + k]; out.nor[to * 3 + k] = nor[v * 3 + k]; out.col[to * 3 + k] = Math.fround(colour[k] * shade); }
    for (let k = 0; k < 2; k++) out.uv[to * 2 + k] = uv[v * 2 + k];
    for (let k = 0; k < 4; k++) { if (jnt[v * 4 + k] > 255) throw new Error(`${name}: a joint above 255`); out.jnt[to * 4 + k] = jnt[v * 4 + k]; out.wgt[to * 4 + k] = wgt[v * 4 + k]; }
  }
  return out;
};

const sameNode = (a, b) => JSON.stringify([a.translation, a.rotation, a.scale, a.matrix, a.skin]) === JSON.stringify([b.translation, b.rotation, b.scale, b.matrix, b.skin]);

const newMeshes = [];
const newMaterials = [];
const materialAt = (m) => {
  const found = newMaterials.findIndex((x) => x.name === m.name);
  if (found >= 0) return found;
  newMaterials.push(m);
  return newMaterials.length - 1;
};
const nodeGets = new Map(); // old node index -> { mesh: new mesh index, name, castShadow }
const nodesGone = new Set();
const report = { meshes: [], kept: [] };

// The meshes the plan keeps as they are (a stand-in head): every accessor carried over.
for (const name of keep) {
  const old = gltf.meshes[meshIndexByName.get(name)];
  const primitives = old.primitives.map((p) => ({
    ...p,
    attributes: Object.fromEntries(Object.entries(p.attributes).map(([k, a]) => [k, carry(a, 34962)])),
    indices: carry(p.indices, 34963),
    material: materialAt(gltf.materials[p.material]),
  }));
  newMeshes.push({ ...old, primitives });
  nodeGets.set(nodeOfMesh.get(meshIndexByName.get(name)), { mesh: newMeshes.length - 1 });
  report.kept.push({ name, triangles: old.primitives.reduce((s, p) => s + gltf.accessors[p.indices].count / 3, 0) });
}

for (const m of plan.meshes) {
  const parts = Object.entries(m.parts).map(([name, target]) => thin(name, target, m.paint?.[name], m.hidden?.[name], false, m.ribs?.[name], m.shadowOnly?.[name]));
  for (const name of Object.keys(m.shadowOnly ?? {})) {
    if (!(name in m.parts)) throw new Error(`${m.name}: "shadowOnly" names ${name}, which is not a part of it`);
    if (!m.shadow || !(name in m.shadow.parts)) throw new Error(`${m.name}: "shadowOnly" names ${name}, which its shadow set is not thinned from`);
  }
  const shadowParts = m.shadow ? Object.entries(m.shadow.parts).map(([name, target]) => thin(name, target, undefined, undefined, true)) : [];
  if (m.shadow && m.castShadow === false) throw new Error(`${m.name}: a mesh with a shadow set casts`);
  const mainTris = parts.reduce((s, p) => s + p.tris, 0);
  const shadowTris = shadowParts.reduce((s, p) => s + p.tris, 0);
  parts.push(...shadowParts);
  const n = parts.reduce((s, p) => s + p.n, 0);
  const tris = mainTris + shadowTris;
  if (n > 65535) throw new Error(`${m.name}: ${n} corners, more than 16-bit indices hold`);
  const all = { pos: new Float32Array(n * 3), nor: new Float32Array(n * 3), uv: new Float32Array(n * 2), jnt: new Uint8Array(n * 4), wgt: new Float32Array(n * 4), col: new Float32Array(n * 3), idx: new Uint16Array(tris * 3) };
  let v0 = 0;
  let i0 = 0;
  for (const p of parts) {
    all.pos.set(p.pos, v0 * 3); all.nor.set(p.nor, v0 * 3); all.uv.set(p.uv, v0 * 2); all.jnt.set(p.jnt, v0 * 4); all.wgt.set(p.wgt, v0 * 4); all.col.set(p.col, v0 * 3);
    for (let i = 0; i < p.idx.length; i++) all.idx[i0 + i] = p.idx[i] + v0;
    v0 += p.n; i0 += p.idx.length;
  }
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { min[k] = Math.min(min[k], all.pos[i * 3 + k]); max[k] = Math.max(max[k], all.pos[i * 3 + k]); }
  const attributes = {
    POSITION: put(all.pos, 5126, "VEC3", 34962, { min, max }),
    NORMAL: put(all.nor, 5126, "VEC3", 34962),
    TEXCOORD_0: put(all.uv, 5126, "VEC2", 34962),
    JOINTS_0: put(all.jnt, 5121, "VEC4", 34962),
    WEIGHTS_0: put(all.wgt, 5126, "VEC4", 34962),
  };
  if (m.painted) attributes.COLOR_0 = put(all.col, 5126, "VEC3", 34962);
  parts.length -= shadowParts.length;
  let material;
  if (m.painted) {
    material = { name: m.material.name, doubleSided: parts.some((p) => p.material.doubleSided) || undefined, pbrMetallicRoughness: { baseColorFactor: [1, 1, 1, 1], metallicFactor: m.material.metalness ?? 0, roughnessFactor: m.material.roughness ?? 0.8 }, ...(m.material.extensions ? { extensions: m.material.extensions } : {}) };
    for (const e of Object.keys(m.material.extensions ?? {})) if (!(gltf.extensionsUsed ?? []).includes(e)) throw new Error(`${m.material.name}: the file does not use ${e}; the plan may give only an extension the file already names`);
  } else {
    const names = new Set(parts.map((p) => p.material.name));
    if (names.size !== 1 || !names.has(m.material)) throw new Error(`${m.name}: not painted, so every part must have the material ${m.material}; the parts have ${[...names].join(", ")}`);
    material = parts[0].material;
  }
  newMeshes.push({ name: m.name, primitives: [{ attributes, indices: put(all.idx, 5123, "SCALAR", 34963), material: materialAt(material) }] });
  // The node: the part of the mesh's own name when there is one, else the first part. The others' nodes go.
  // (A shadow part's own node is not touched here: the part is seen in another mesh of the plan, or in this one.)
  const partNodes = parts.map((p) => nodeOfMesh.get(meshIndexByName.get(p.name)));
  const own = partNodes[Math.max(0, parts.findIndex((p) => p.name === m.name))];
  for (const at of partNodes) {
    if (!sameNode(gltf.nodes[at], gltf.nodes[own])) throw new Error(`${m.name}: the parts' nodes do not stand the same way or do not share a skin`);
    if (gltf.nodes[at].children?.length) throw new Error(`${m.name}: a part's node has children`);
    if (at !== own) nodesGone.add(at);
  }
  nodeGets.set(own, { mesh: newMeshes.length - 1, name: m.name, castShadow: m.castShadow !== false, shadowDraw: m.shadow ? { start: mainTris * 3, count: shadowTris * 3 } : null });
  report.meshes.push({ name: m.name, castShadow: m.castShadow !== false, painted: !!m.painted, material: material.name, triangles: mainTris, shadowTriangles: m.shadow ? shadowTris : null, corners: n, shadowParts: shadowParts.map((p) => ({ name: p.name, from: p.from, asked: m.shadow.parts[p.name], triangles: p.tris, corners: p.n, error: +p.error.toFixed(5) })), parts: parts.map((p) => ({ name: p.name, from: p.from, asked: m.parts[p.name].triangles ?? m.parts[p.name], ...(typeof m.parts[p.name] === "object" ? { ownRule: m.parts[p.name] } : {}), triangles: p.tris, corners: p.n, error: +p.error.toFixed(5), ...(p.leftOut ? { leftOutOfTheMainDrawAsShadowOnly: p.leftOut, shadowOnlyRule: m.shadowOnly[p.name] } : {}), ...(p.hid ? { hiddenInTheFilesPose: p.hid.hiddenAtFirst, droppedAsHidden: p.hid.dropped } : {}), ...(m.painted ? { colour: p.colour } : {}) })) });
}

// ---- nodes, skins, animations ----
const nodeAt = new Map();
const nodes = [];
gltf.nodes.forEach((n, i) => {
  if (nodesGone.has(i)) return;
  nodeAt.set(i, nodes.length);
  const gets = nodeGets.get(i);
  const copy = { ...n };
  if (gets) {
    copy.mesh = gets.mesh;
    if (gets.name) copy.name = gets.name;
    if (gets.castShadow === false) copy.extras = { ...(copy.extras ?? {}), castShadow: false };
    if (gets.shadowDraw) copy.extras = { ...(copy.extras ?? {}), shadowDraw: gets.shadowDraw };
  } else if (copy.mesh !== undefined) throw new Error(`node ${n.name} holds a mesh the plan did not place`);
  nodes.push(copy);
});
const to = (i) => { if (!nodeAt.has(i)) throw new Error(`a node that went (${gltf.nodes[i].name}) is still pointed at`); return nodeAt.get(i); };
for (const n of nodes) if (n.children) n.children = n.children.filter((c) => !nodesGone.has(c)).map(to);
const scenes = gltf.scenes.map((s) => ({ ...s, nodes: s.nodes.filter((c) => !nodesGone.has(c)).map(to) }));
const skins = (gltf.skins ?? []).map((s) => ({ ...s, joints: s.joints.map(to), ...(s.skeleton !== undefined ? { skeleton: to(s.skeleton) } : {}), ...(s.inverseBindMatrices !== undefined ? { inverseBindMatrices: carry(s.inverseBindMatrices) } : {}) }));
const animations = (gltf.animations ?? []).map((a) => ({
  ...a,
  samplers: a.samplers.map((s) => ({ ...s, input: carry(s.input), output: carry(s.output) })),
  channels: a.channels.map((c) => ({ ...c, target: { ...c.target, node: to(c.target.node) } })),
}));

const pad = (4 - (length % 4)) % 4;
if (pad) { chunks.push(Buffer.alloc(pad)); length += pad; }
// Pictures are not carried: a part with a picture on it goes into a painted mesh under a colour the plan gives
// it ("paint"). A material the packed file still uses must have none.
for (const m of newMaterials) if (/"index"\s*:/.test(JSON.stringify([m.pbrMetallicRoughness?.baseColorTexture, m.pbrMetallicRoughness?.metallicRoughnessTexture, m.normalTexture, m.occlusionTexture, m.emissiveTexture].filter(Boolean)))) throw new Error(`${m.name}: a material with a picture is still used; pictures are not carried`);
const { images: _images, textures: _textures, samplers: _samplers, ...gltfNoPictures } = gltf;
report.picturesLeftOut = (gltf.images ?? []).length;
const outJson = { ...gltfNoPictures, accessors, bufferViews: views, buffers: [{ byteLength: length }], meshes: newMeshes, materials: newMaterials, nodes, scenes, ...(gltf.skins ? { skins } : {}), ...(gltf.animations ? { animations } : {}) };
let text = Buffer.from(JSON.stringify(outJson), "utf8");
if (text.length % 4) text = Buffer.concat([text, Buffer.alloc(4 - (text.length % 4), 0x20)]);
const head = Buffer.alloc(12);
head.write("glTF", 0, "ascii"); head.writeUInt32LE(2, 4); head.writeUInt32LE(12 + 8 + text.length + 8 + length, 8);
const jh = Buffer.alloc(8); jh.writeUInt32LE(text.length, 0); jh.write("JSON", 4, "ascii");
const bh = Buffer.alloc(8); bh.writeUInt32LE(length, 0); bh.write("BIN\0", 4, "ascii");
const out = Buffer.concat([head, jh, text, bh, ...chunks]);
writeFileSync(outPath, out);

// ---- the sum, both passes counted ----
const inMain = report.meshes.reduce((s, m) => s + m.triangles, 0);
const inShadow = report.meshes.reduce((s, m) => s + (!m.castShadow ? 0 : m.shadowTriangles ?? m.triangles), 0);
const limit = plan.limit?.trianglesBothPasses ?? 10000;
Object.assign(report, {
  man: plan.man, plan: planPath, planSha256: sha(readFileSync(planPath)), from: { file: inPath, bytes: raw.length, sha256: sha(raw), meshes: gltf.meshes.length, materials: gltf.materials.length },
  to: { file: outPath, bytes: out.length, sha256: sha(out), meshes: newMeshes.length, materials: newMaterials.length, nodes: nodes.length, joints: skins[0]?.joints.length ?? 0, animations: animations.length },
  body: { meshes: report.meshes.length, mainDraws: report.meshes.length, shadowDraws: report.meshes.filter((m) => m.castShadow).length, trianglesInMainPass: inMain, trianglesInShadowPass: inShadow, trianglesBothPasses: inMain + inShadow, limit, under: inMain + inShadow < limit },
});
for (const m of report.meshes) {
  console.log(`${m.name}: ${m.triangles} triangles, ${m.corners} corners, ${!m.castShadow ? "casts none" : m.shadowTriangles !== null ? `casts by its shadow set of ${m.shadowTriangles} triangles` : "casts"}, material ${m.material}${m.painted ? " (painted)" : ""}`);
  for (const p of m.parts) console.log(`    ${p.name.padEnd(20)} ${String(p.from).padStart(5)} -> ${String(p.triangles).padStart(5)} (asked ${p.asked}; error ${p.error}${p.droppedAsHidden !== undefined ? `; ${p.droppedAsHidden} dropped as hidden, of ${p.hiddenInTheFilesPose} hidden in the file's pose` : ""})`);
  for (const p of m.shadowParts) console.log(`    shadow of ${p.name.padEnd(10)} ${String(p.from).padStart(5)} -> ${String(p.triangles).padStart(5)} (asked ${p.asked}; error ${p.error})`);
}
console.log(`body: ${report.body.mainDraws} draws in the main pass, ${report.body.shadowDraws} in the shadow pass; ${report.body.trianglesInMainPass} triangles in the main pass, ${report.body.trianglesInShadowPass} in the shadow pass, ${report.body.trianglesBothPasses} with both counted, against ${limit}: ${report.body.under ? "under" : "NOT under"}`);
console.log(`${outPath}: ${out.length} bytes, sha256 ${report.to.sha256}; ${animations.length} animations, ${report.to.joints} joints, ${nodes.length} nodes`);
if (recordPath) writeFileSync(recordPath, `${JSON.stringify(report, null, 2)}\n`);
if (!report.body.under) process.exit(1);
