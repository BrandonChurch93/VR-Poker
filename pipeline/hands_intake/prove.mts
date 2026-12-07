// THE INTAKE'S PROOF, BY THE PAGE'S OWN LOADER AND POSER (rulings B1012, 6 and B1033, 3e).
//   npx tsx pipeline/hands_intake/prove.mts --was public/models/hands/left-hand.film.glb --now <the tool's file> [--side left] [--json out.json]
// Both files are read by three's GLTFLoader and posed by src/hands/clay-pose.ts (poseClayHand) with the wrist at the
// origin: as the bones lie in the file, and in three grips of src/hands/grips.ts (the fan of five, a glass in the
// wrapped grip, a chip in the pinch). Printed for each pose:
//  - how far the new clay's points are from the old clay's, point by point when the two have the same count (a
//    stand-in), and always from each new point to the nearest old point (mean, 95th centile, most);
//  - the gap from each group of the hand's skin (thumb pad, index, middle, ring, little, palm) to the held thing's
//    stand-in body, old and new, and the difference (bar: within 2 mm of today's).
// It measures and prints; it changes no file.
import fs from "node:fs";
import path from "node:path";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import type { FiveFingers, HandSide, Pose } from "../../src/core/world";
import { captureClayHandRest, poseClayHand, type ClayHandRig } from "../../src/hands/clay-pose";
import { fanHold, gripFor, heldAs } from "../../src/hands/grips";
import type { ThingShape } from "../../src/hands/port";

const flag = (name: string, d: string) => { const i = process.argv.indexOf(`--${name}`); return i >= 0 ? process.argv[i + 1]! : d; };
const side = flag("side", "left") as HandSide;
const GROUPS = ["thumb pad", "thumb root", "index", "middle", "ring", "little", "palm"] as const;
const groupOf = (bone: string): number =>
  /^thumb-(tip|phalanx-distal)/.test(bone) ? 0 : /^thumb/.test(bone) ? 1 : /metacarpal|wrist/.test(bone) ? 6 : /^index/.test(bone) ? 2 : /^middle/.test(bone) ? 3 : /^ring/.test(bone) ? 4 : 5;

interface Clay { rig: ClayHandRig; mesh: THREE.SkinnedMesh; idx: number[]; group: Uint8Array; meshes: number; tris: number; edges: number[] }
const load = async (file: string): Promise<Clay> => {
  const g = globalThis as Record<string, unknown>;
  g.self ??= globalThis;
  g.createImageBitmap ??= async () => ({ width: 1, height: 1, close() {} });
  const buf = fs.readFileSync(path.resolve(process.cwd(), file));
  const gltf = await new GLTFLoader().parseAsync(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer, "");
  const rig = captureClayHandRest(gltf.scene as never);
  let mesh: THREE.SkinnedMesh | undefined; let meshes = 0;
  gltf.scene.traverse((o) => { const sk = o as THREE.SkinnedMesh; if (sk.isMesh) meshes++; if (sk.isSkinnedMesh && (/hand_clay/.test(o.name + " " + (o.parent?.name ?? "")) || o.name === `${side}_hand`)) mesh = sk; });
  if (!mesh) throw new Error(`no clay mesh in ${file}`);
  const si = mesh.geometry.getAttribute("skinIndex"), sw = mesh.geometry.getAttribute("skinWeight");
  // the rough tier's one-mesh hand: its clay only (_PART 0), not the cuff, the nails or the watch
  const part = mesh.geometry.getAttribute("_part"); const idx: number[] = [];
  for (let i = 0; i < si.count; i++) if (!part || Math.round(part.getX(i)) === 0) idx.push(i);
  const group = new Uint8Array(idx.length);
  idx.forEach((i, n) => { let best = 0, bw = -1; for (let k = 0; k < 4; k++) if (sw.getComponent(i, k) > bw) { bw = sw.getComponent(i, k); best = si.getComponent(i, k); } group[n] = groupOf(mesh!.skeleton.bones[best]?.name ?? ""); });
  let tris = 0; const ix = mesh.geometry.index!; for (let t = 0; t < ix.count; t += 3) if (!part || Math.round(part.getX(ix.getX(t))) === 0) tris++;
  // the clay's edges, once each, by place in idx: how far a grip stretches them tells where the weights jump
  const at = new Map<number, number>(); idx.forEach((i, n) => at.set(i, n));
  const seen = new Set<number>(); const edges: number[] = [];
  for (let t = 0; t < ix.count; t += 3) { const tri = [at.get(ix.getX(t)), at.get(ix.getX(t + 1)), at.get(ix.getX(t + 2))]; if (tri.some((x) => x === undefined)) continue;
    for (let e = 0; e < 3; e++) { const p = Math.min(tri[e]!, tri[(e + 1) % 3]!), q = Math.max(tri[e]!, tri[(e + 1) % 3]!); const key = p * idx.length + q; if (!seen.has(key)) { seen.add(key); edges.push(p, q); } } }
  return { rig, mesh, idx, group, meshes, tris, edges };
};
/** The edges a pose makes longer than they lie in the file: how many by over 2 mm, and the most, mm. */
const stretch = (edges: number[], bind: Float64Array, posed: Float64Array) => {
  const len = (p: Float64Array, a: number, b: number) => Math.hypot(p[a * 3]! - p[b * 3]!, p[a * 3 + 1]! - p[b * 3 + 1]!, p[a * 3 + 2]! - p[b * 3 + 2]!);
  let over = 0, most = 0;
  for (let e = 0; e < edges.length; e += 2) { const more = len(posed, edges[e]!, edges[e + 1]!) - len(bind, edges[e]!, edges[e + 1]!); if (more > 0.002) over++; if (more > most) most = more; }
  return { edges: edges.length / 2, longerByOver2Mm: over, mostMm: +(most * 1000).toFixed(3) };
};
const v = new THREE.Vector3();
const points = (c: Clay, pose: null | { pinch: number; curl: FiveFingers; around: number }): Float64Array => {
  if (pose) poseClayHand(c.rig, side, { p: [0, 0, 0], q: [0, 0, 0, 1] }, pose.pinch, pose.curl, pose.around);
  c.rig.root.updateMatrixWorld(true);
  c.mesh.skeleton.update();
  const n = c.group.length, out = new Float64Array(n * 3);
  for (let k = 0; k < n; k++) { c.mesh.getVertexPosition(c.idx[k]!, v).applyMatrix4(c.mesh.matrixWorld); out[k * 3] = v.x; out[k * 3 + 1] = v.y; out[k * 3 + 2] = v.z; }
  return out;
};
// nearest old point to each new point, by a grid of 4 mm cells
const nearest = (a: Float64Array, b: Float64Array): number[] => {
  const cell = 0.004, key = (x: number, y: number, z: number) => `${x},${y},${z}`; const grid = new Map<string, number[]>();
  for (let k = 0; k < b.length / 3; k++) { const id = key(Math.floor(b[k * 3]! / cell), Math.floor(b[k * 3 + 1]! / cell), Math.floor(b[k * 3 + 2]! / cell)); (grid.get(id) ?? grid.set(id, []).get(id)!).push(k); }
  const out: number[] = [];
  for (let k = 0; k < a.length / 3; k++) { const x = a[k * 3]!, y = a[k * 3 + 1]!, z = a[k * 3 + 2]!; const cx = Math.floor(x / cell), cy = Math.floor(y / cell), cz = Math.floor(z / cell); let best = Infinity;
    for (let ring = 1; ring <= 6 && best > ((ring - 1) * cell) ** 2; ring++) for (let i = -ring; i <= ring; i++) for (let j = -ring; j <= ring; j++) for (let l = -ring; l <= ring; l++) {
      if (Math.max(Math.abs(i), Math.abs(j), Math.abs(l)) !== ring && ring > 1) continue;
      const list = grid.get(key(cx + i, cy + j, cz + l)); if (!list) continue;
      for (const m of list) { const d = (x - b[m * 3]!) ** 2 + (y - b[m * 3 + 1]!) ** 2 + (z - b[m * 3 + 2]!) ** 2; if (d < best) best = d; } }
    out.push(Math.sqrt(best)); }
  return out;
};
const stats = (d: number[]) => { const s = [...d].sort((p, q) => p - q); return { meanMm: +(s.reduce((p, q) => p + q, 0) / s.length * 1000).toFixed(4), p95Mm: +(s[Math.floor(s.length * 0.95)]! * 1000).toFixed(4), mostMm: +(s[s.length - 1]! * 1000).toFixed(4) }; };
// the gap from each group's skin to a round body (radius, half height along its own y) at a pose in the hand's frame; negative: inside it
const gaps = (pts: Float64Array, group: Uint8Array, body: { at: Pose; radius: number; halfHeight: number }): (number | null)[] => {
  const m = new THREE.Matrix4().compose(new THREE.Vector3(...body.at.p), new THREE.Quaternion(...body.at.q), new THREE.Vector3(1, 1, 1)).invert();
  const least = GROUPS.map(() => Infinity);
  for (let k = 0; k < group.length; k++) { v.set(pts[k * 3]!, pts[k * 3 + 1]!, pts[k * 3 + 2]!).applyMatrix4(m);
    const qx = Math.hypot(v.x, v.z) - body.radius, qy = Math.abs(v.y) - body.halfHeight; const d = Math.min(Math.max(qx, qy), 0) + Math.hypot(Math.max(qx, 0), Math.max(qy, 0)); if (d < least[group[k]!]!) least[group[k]!] = d; }
  return least.map((x) => (Number.isFinite(x) ? +(x * 1000).toFixed(3) : null));
};

const was = await load(flag("was", `public/models/hands/${side}-hand.film.glb`)), now = await load(flag("now", ""));
const fan: ThingShape = { id: "fan", kind: "fan", p: [0, 0, 0], q: [0, 0, 0, 1], radius: 0.06, halfHeight: 0.002, flat: true, where: "hand" } as ThingShape;
const glass: ThingShape = { id: "glass", kind: "whiskey_glass", p: [0, 0, 0], q: [0, 0, 0, 1], radius: 0.04, halfHeight: 0.045, flat: false, where: "hand" } as ThingShape;
const chip: ThingShape = { id: "chip", kind: "chip", p: [0, 0, 0], q: [0, 0, 0, 1], radius: 0.0195, halfHeight: 0.0017, flat: true, where: "hand" } as ThingShape;
const poses: { name: string; pose: null | { pinch: number; curl: FiveFingers; around: number }; body?: { at: Pose; radius: number; halfHeight: number } }[] = [{ name: "as the bones lie in the file", pose: null }];
for (const [name, shape] of [["the fan of five", fan], ["a glass, wrapped", glass], ["a chip, pinched", chip]] as const) {
  const grip = gripFor(side, shape); const held = heldAs(grip, [0, 0, 0, 1]);
  const at = name === "the fan of five" ? { p: fanHold(side, 5).p, q: fanHold(side, 5).q } : held.thingInHand;
  const curl = name === "the fan of five" ? fanHold(side, 5).curl : held.curl;
  poses.push({ name, pose: { pinch: grip.pinch, curl, around: (grip as { around?: number }).around ?? 0 }, body: { at, radius: shape.radius, halfHeight: shape.halfHeight } });
}
const same = was.group.length === now.group.length;
const out: Record<string, unknown> = { was: flag("was", ""), now: flag("now", ""), side, points: { was: was.group.length, now: now.group.length }, triangles: { was: was.tris, now: now.tris }, meshes: { was: was.meshes, now: now.meshes }, poses: [] };
let worst = 0, worstGap = 0, over2 = 0;
const strays: { pose: string; points: [number, number][] }[] = [];
let bindA: Float64Array | undefined, bindB: Float64Array | undefined;
for (const p of poses) {
  // the bind pose is read first, before any pose is set on either rig
  const a = points(was, p.pose), b = points(now, p.pose);
  const row: Record<string, unknown> = { pose: p.name, curl: p.pose?.curl ?? null, pinch: p.pose?.pinch ?? null, around: p.pose?.around ?? null };
  if (same) { const d: number[] = []; for (let k = 0; k < a.length / 3; k++) d.push(Math.hypot(a[k * 3]! - b[k * 3]!, a[k * 3 + 1]! - b[k * 3 + 1]!, a[k * 3 + 2]! - b[k * 3 + 2]!)); row.pointByPoint = stats(d); worst = Math.max(worst, (row.pointByPoint as { mostMm: number }).mostMm); }
  bindA ??= a; bindB ??= b;
  if (p.pose) row.edgesStretched = { was: stretch(was.edges, bindA, a), now: stretch(now.edges, bindB, b) };
  const near = nearest(b, a);
  row.newToNearestOld = stats(near);
  // the points that stand off: how many are over 1.5 mm from the old skin, and in which group of bones the tool put them
  const off: Record<string, number> = {}; let offCount = 0; near.forEach((d, k) => { if (d > 0.0015) { offCount++; off[GROUPS[now.group[k]!]!] = (off[GROUPS[now.group[k]!]!] ?? 0) + 1; } });
  row.over1p5Mm = { points: offCount, byGroup: off };
  // the bar for a hand that is not the built surface (ruling B1052, 2): no point over 2 mm off at any pose
  row.over2Mm = near.filter((d) => d > 0.002).length; over2 += row.over2Mm as number;
  if (flag("strays", "")) strays.push({ pose: p.name, points: near.map((d, k) => [now.idx[k]!, +(d * 1000).toFixed(3)] as [number, number]).filter((r) => r[1] > 1.5) });
  if (p.body) { const ga = gaps(a, was.group, p.body), gb = gaps(b, now.group, p.body); row.gapsMm = Object.fromEntries(GROUPS.map((g, k) => [g, { was: ga[k], now: gb[k], moved: ga[k] !== null && gb[k] !== null ? +(gb[k]! - ga[k]!).toFixed(3) : null }]));
    for (const k of GROUPS.keys()) if (ga[k] !== null && gb[k] !== null && Math.min(ga[k]!, gb[k]!) < 10) worstGap = Math.max(worstGap, Math.abs(gb[k]! - ga[k]!)); }
  (out.poses as unknown[]).push(row);
  console.log(`[prove] ${p.name}: ${same ? "point by point " + JSON.stringify(row.pointByPoint) + "; " : ""}new to nearest old ${JSON.stringify(row.newToNearestOld)}; over 1.5 mm: ${JSON.stringify(row.over1p5Mm)}`);
  if (p.pose) console.log(`[prove]   edges the pose makes longer by over 2 mm (was / now): ${JSON.stringify((row.edgesStretched as { was: unknown }).was)} / ${JSON.stringify((row.edgesStretched as { now: unknown }).now)}`);
  if (p.body) console.log(`[prove]   gaps mm (was / now): ${GROUPS.map((g) => `${g} ${(row.gapsMm as Record<string, { was: number; now: number }>)[g]!.was} / ${(row.gapsMm as Record<string, { was: number; now: number }>)[g]!.now}`).join("; ")}`);
}
out.mostPointByPointMm = same ? worst : null; out.mostGapMoveMm = +worstGap.toFixed(3); out.pointsOver2MmOverThePoses = over2;
if (flag("strays", "")) fs.writeFileSync(flag("strays", ""), JSON.stringify(strays) + "\n");
console.log(`[prove] ${same ? `most point by point over the four poses: ${worst} mm (bar 0.5); ` : ""}most a grip's gap moved (groups within 10 mm of the thing): ${worstGap.toFixed(3)} mm (bar 2); points over 2 mm off, the four poses together: ${over2}`);
if (flag("json", "")) fs.writeFileSync(flag("json", ""), JSON.stringify(out, null, 1) + "\n");
